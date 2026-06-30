## Asistente de Decaimiento Radiactivo

## Descripción del Proyecto
Esta es una aplicación web interactiva que simula en tiempo real el decaimiento exponencial de radiofármacos utilizados en Medicina Nuclear (como es el Tecnecio-99m). Resuelve la problemática profesional para verificar el cálculo de la actividad manual y la dosis inyectable a mano, optimizando el tiempo y reduciendo errores humanos.

## Funcionalidades Principales del Proyecto
- **Estructuras de Condicionales y Validaciones:** El programa evalúa si las entradas ingresadas por el usuario son números positivos reales, bloqueando cálculos erróneos y enviando advertencias.
- **Arreglos, Objetos y Ciclos:** La lista de isótopos se genera dinámicamente desde un arreglo de objetos iterado mediante un ciclo `for`.
- **Interacción con la Consola:** Al ingresar datos válidos, el algoritmo calcula una proyección automatizada del decaimiento para las próximas 5 horas y la renderiza limpiamente en la consola del navegador mediante `console.table()`.
- **Modularidad:** Toda la lógica matemática del decaimiento, generación de tablas está encapsulada en funciones propias usando sintaxis Javascript ES6 (`let`, `const`, y arrow functions).

## Tecnologías Utilizadas
- HTML5
- CSS3 
- JavaScript Vanilla

## Instrucciones de Uso
1. Abre el archivo `index.html` en cualquier navegador web.
2. Ingresa el tipo de examen a realizar.
3. Coloque los datos del vial actual, peso del paciente y la hora de la cita médica programada.
4. El volumen de inyección y actividad del vial, se calculará en tiempo real.

## Sobre el autor
- **Autor:** Nate Castro
- **Repositorio:** https://github.com/natedev-lab/54-1-javascript-main-m3-calc.git

