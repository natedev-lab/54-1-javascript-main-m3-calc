/* Arreglos y Objetos de Isótopos*/
const isotopos = [
    { nombre: "Tecnecio-99m", vidaMediaHoras: 6.0067 },
    { nombre: "Flúor-18", vidaMediaHoras: 1.828 },
];

let timerInterval = null;
let ultimaProyeccionGenerada = false;
let welcomeModalInstance = null;
let biosecurityToast = null;

/* Inicio, configuración del DOM tras cargar la página */
window.onload = () => {
    inicializarSelect();
    configurarFechas();
    
    // Modal de bienvenida
    welcomeModalInstance = new bootstrap.Modal(document.getElementById('welcomeModal'));
    welcomeModalInstance.show();

    // Toast de bioseguridad
    const toastElement = document.getElementById('validationToast');
    if (toastElement) {
        biosecurityToast = new bootstrap.Toast(toastElement, { autohide: true, delay: 4000 });
    }

    startMonitor(true);
};

/* Evento del botón de Modal*/
document.getElementById('saveNameBtn').addEventListener('click', () => {
    let inputNombre = document.getElementById('userNameInput').value.trim();
    
    /* El usuario no escribió nada, PROMPT para ingreso obligatorio*/
    if (!inputNombre || inputNombre === "") {
        inputNombre = prompt("⚠️ No ingresaste un nombre en el formulario.\nPor favor, usa esta ventana para ingresar tu nombre de Tecnólogo Médico:");
    }

    const nombreUsuario = (inputNombre && inputNombre.trim() !== "") ? inputNombre.trim() : 'Usuario Anónimo';
    
    console.log(`%c¡Bienvenido/a al sistema, ${nombreUsuario}!`, 'color: #0d6efd; font-size: 16px; font-weight: bold;');
    
    welcomeModalInstance.hide();
});

/* Escuchadores de eventos */
document.getElementById('decayForm').addEventListener('input', () => {
    ultimaProyeccionGenerada = false; 
    startMonitor(false); 
});

document.getElementById('examType').addEventListener('change', (event) => {
    const cardiacOptions = document.getElementById('cardiacOptions');
    const doseInput = document.getElementById('prescribedDose');
    
    if (event.target.value === 'cardiaco') {
        cardiacOptions.classList.remove('d-none');
    } else {
        cardiacOptions.classList.add('d-none');
    }

    doseInput.disabled = false; // Siempre habilitado para dosis maxima en examen
    if (event.target.value === 'tiroideo') {
        doseInput.value = 10;
    }

    startMonitor(false);
});

document.getElementById('isPediatric').addEventListener('change', (event) => {
    const adultOptions = document.getElementById('adultOptions');
    const pediatricOptions = document.getElementById('pediatricOptions');
    
    if (event.target.checked) {
        adultOptions.classList.add('d-none');
        pediatricOptions.classList.remove('d-none');
    } else {
        adultOptions.classList.remove('d-none');
        pediatricOptions.classList.add('d-none');
    }
    startMonitor(false);
});

/* Funciones de Inicio */
function inicializarSelect() {
    const select = document.getElementById('isotope');
    for (let i = 0; i < isotopos.length; i++) {
        let option = document.createElement('option');
        option.value = isotopos[i].vidaMediaHoras;
        option.text = `${isotopos[i].nombre} (Vida media: ~${isotopos[i].vidaMediaHoras.toFixed(2)}h)`;
        select.appendChild(option);
    }
}

function configurarFechas() {
    const now = new Date();
    const tzOffset = now.getTimezoneOffset() * 60000;
    const localISOTime = (new Date(Date.now() - tzOffset)).toISOString().slice(0, 16);
    document.getElementById('calibrationTime').value = localISOTime;
    
    const appointment = new Date(now.getTime() + (2 * 60 * 60 * 1000));
    const localApptTime = (new Date(appointment.getTime() - tzOffset)).toISOString().slice(0, 16);
    document.getElementById('appointmentTime').value = localApptTime;
}

/* Ingreso de parámetros numéricos y retorno */
function calculateActivity(A0, halfLifeHours, startTimeMs, targetTimeMs) {
    const timeDiffHours = (targetTimeMs - startTimeMs) / (1000 * 60 * 60);
    const lambda = Math.LN2 / halfLifeHours;
    return A0 * Math.exp(-lambda * timeDiffHours);
}

function generarTablaConsola(A0, halfLifeHours, startTimeMs, unit) {
    let proyeccion = [];
    for (let hora = 1; hora <= 5; hora++) {
        let futuroMs = startTimeMs + (hora * 60 * 60 * 1000);
        let actFutura = calculateActivity(A0, halfLifeHours, startTimeMs, futuroMs);
        proyeccion.push({
            "Tiempo": `+${hora} Hora(s)`,
            "Actividad Restante": `${actFutura.toFixed(2)} ${unit}`
        });
    }
    console.table(proyeccion);
}

/* Función para validación*/
function validarEntradas(A0, V0, peso, unit, examType, dosis, isInitialLoad) {
    let esValido = true;
    let mostrarToast = false; 

    const weightError = document.getElementById('weightError');
    const radiationError = document.getElementById('radiationError');
    const doseError = document.getElementById('doseError');
    const volumeError = document.getElementById('volumeError');

    // 1. Verificar el peso
    if (examType === 'cardiaco') {
        if (isNaN(peso) || peso <= 0) {
            if (weightError) weightError.classList.remove('d-none');
            esValido = false;
        } else {
            if (weightError) weightError.classList.add('d-none');
        }
    } else {
        if (weightError) weightError.classList.add('d-none');
    }

    // 2. Verificar el volumen inicial
    if (isNaN(V0) || V0 <= 0) {
        if (volumeError) volumeError.classList.remove('d-none');
        esValido = false;
    } else {
        if (volumeError) volumeError.classList.add('d-none');
    }

    // 3. Alerta Bioseguridad: Actividad Vial (> 30 mCi)
    let actividad_mCi = (unit === 'MBq') ? (A0 / 37) : A0;
    if (!isNaN(A0) && actividad_mCi > 30) {
        if (radiationError) radiationError.classList.remove('d-none');
        esValido = false;
        mostrarToast = true; 
    } else {
        if (radiationError) radiationError.classList.add('d-none');
    }

    // 4. Alerta Radioprotección al paciente: Dosis Prescrita (> 25 mCi)
    const isDoseEnabled = !document.getElementById('prescribedDose').disabled;
    if (isDoseEnabled) {
        let dosis_mCi = (unit === 'MBq') ? (dosis / 37) : dosis;
        if (!isNaN(dosis) && dosis_mCi > 25) {
            if (doseError) doseError.classList.remove('d-none');
            esValido = false;
            mostrarToast = true; 
        } else {
            if (doseError) doseError.classList.add('d-none');
        }
    } else {
        if (doseError) doseError.classList.add('d-none');
    }

    // Validación estructural básica
    if (isNaN(A0) || A0 < 0 || (isDoseEnabled && isNaN(dosis))) {
        esValido = false;
    }

    /* DISPARADOR con toast.*/
    if (mostrarToast && !isInitialLoad) {
        console.warn('⚠️ ALERTA: Límite de bioseguridad superado.');
        alert("⚠️ ALERTA DE RADIOPROTECCIÓN\nLímite de bioseguridad superado. Por favor, verifica la Actividad Inicial o la Dosis Prescrita.");
        if (biosecurityToast) biosecurityToast.show();
    }
    
    return esValido;
}

/* Monitor Principal en Tiempo Real */
function startMonitor(isInitialLoad = false) {
    if (timerInterval) clearInterval(timerInterval);

    const halfLifeHours = parseFloat(document.getElementById('isotope').value);
    const A0 = parseFloat(document.getElementById('initialActivity').value);
    const V0 = parseFloat(document.getElementById('initialVolume').value);
    const peso = parseFloat(document.getElementById('patientWeight').value);
    const unit = document.getElementById('unit').value;
    const calibTime = new Date(document.getElementById('calibrationTime').value).getTime();
    const prescribedDose = parseFloat(document.getElementById('prescribedDose').value);
    const apptTime = new Date(document.getElementById('appointmentTime').value).getTime();
    const examType = document.getElementById('examType').value;
    const isPediatric = document.getElementById('isPediatric').checked;
    const canExercise = document.getElementById('canExercise').checked;
    const needsStress = document.getElementById('needsStress').checked;

    document.getElementById('unitDisplay').innerText = unit;

    if (!validarEntradas(A0, V0, peso, unit, examType, prescribedDose, isInitialLoad) || isNaN(calibTime)) {
        document.getElementById('currentActivityDisplay').innerText = "ERR";
        document.getElementById('injectionVolume').innerText = "--";
        return; 
    }

    let dipiDose = 0;
    let factorUtilizado = 0;
    const dipiAlert = document.getElementById('dipiAlert');

    if (examType === 'cardiaco') {
        if (isPediatric) {
            if (needsStress) { factorUtilizado = 0.56; dipiDose = peso * factorUtilizado; }
        } else {
            if (!canExercise) { factorUtilizado = 0.852; dipiDose = peso * factorUtilizado; }
        }
    }
/*Para mostrar dosis calculada de DIPI y el factor utilizado, si corresponde*/
    if (dipiDose > 0) {
        document.getElementById('dipiDose').innerText = dipiDose.toFixed(2);
        document.getElementById('dipiFactor').innerText = factorUtilizado;
        dipiAlert.classList.remove('d-none');
    } else {
        dipiAlert.classList.add('d-none');
    }

    if (!ultimaProyeccionGenerada) {
        generarTablaConsola(A0, halfLifeHours, calibTime, unit);
        ultimaProyeccionGenerada = true;
    }

    timerInterval = setInterval(() => {
        const now = Date.now();
        let currentActivity = calculateActivity(A0, halfLifeHours, calibTime, now);
        
        if (now < calibTime) currentActivity = A0; 
        document.getElementById('currentActivityDisplay').innerText = currentActivity.toFixed(2);

        const injectionVolDisplay = document.getElementById('injectionVolume');
        const injectionUnitDisplay = document.getElementById('injectionUnit');

        if (!isNaN(apptTime) && !isNaN(prescribedDose) && prescribedDose > 0 && V0 > 0) {
            let activityAtAppt = calculateActivity(A0, halfLifeHours, calibTime, apptTime);
            let doseEnLaMismaUnidad = (unit === 'MBq') ? (prescribedDose * 37) : prescribedDose;
            
            let concentrationAtAppt = activityAtAppt / V0;
            let volumeRequired = doseEnLaMismaUnidad / concentrationAtAppt;
            
            injectionVolDisplay.innerText = volumeRequired.toFixed(2);
            injectionUnitDisplay.innerText = "mL";
        } else {
            injectionVolDisplay.innerText = "--";
            injectionUnitDisplay.innerText = "mL";
        }
    }, 500);
}
