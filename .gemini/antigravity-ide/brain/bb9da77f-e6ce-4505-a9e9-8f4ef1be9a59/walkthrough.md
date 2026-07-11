# Walkthrough: Flujo de Veterinaria Interactivo (React + TS + Tailwind v4 + React Flow)

Hemos completado y mejorado el desarrollo de la prueba de concepto para la visualización interactiva y gestión de la trazabilidad del proceso clínico veterinario (**Consulta → Estudios / Hospitalización / Cirugía**), integrando la autogeneración dinámica del flujo de trabajo, una progresión de estados completamente integrada y un diseño premium en **Modo Claro (Light Mode)** estructurado mediante un panel de control de navegación.

## Estructura e Implementación

El proyecto se estructuró utilizando un de diseño modular con **React**, **TypeScript**, **Tailwind CSS v4** y **React Flow (@xyflow/react)**:

1. **Base de Datos Clínica (`src/data/patients.ts`)**:
   - Define las interfaces de tipado estricto (`Patient`, `ClinicStep`, `StepDetails`, `ChecklistItem`, `StudyCase`).
   - Contiene un dataset de demostración con 8 mascotas: **Luna**, **Max**, **Rocky**, **Kira** (casos abiertos) y **Thor**, **Bella**, **Coco**, **Toby** (casos cerrados / de alta).
   - **Simulación desde Flujo Limpio (Inicio en Consulta)**: Todos los casos abiertos (Luna, Max, Rocky y Kira) se han configurado para iniciar predeterminadamente en **Fase 1: Consulta Inicial (`currentStep: 0`)** y con todos sus estudios complementarios correspondientes en estado **pendiente de resultados (`pending_results`)**. Esto permite al usuario ejecutar la simulación desde un flujo completamente limpio e interactuar con la subida de archivos y derivación desde cero.

2. **Menú de Navegación Lateral Restructurado (`src/components/Sidebar.tsx`)**:
   - Se eliminó toda la información de ficha de mascota de la barra lateral, dejándola exclusivamente para la navegación principal del sistema.
   - Ofrece dos accesos principales mediante botones interactivos estilizados:
     - **Simulador Flujo**: Pantalla del diagrama interactivo y editor de la mascota activa.
     - **Listado de Casos**: Panel general con todos los expedientes del hospital clínico.

3. **Panel General de Control de Casos (`src/App.tsx`)**:
   - **Pantalla Inicial (Listado de Casos)**: Por defecto, la aplicación ahora inicia en la pestaña de **Listado de Casos** con el drawer de detalles cerrado, ofreciendo un panel general limpio y ordenado de bienvenida.
   - **Casos Abiertos (En Proceso)**: Lista a las mascotas que se encuentran actualmente en tratamiento (`currentStep < 4`), mostrando su nombre, especie/raza, ID, la **fase activa exacta** en la que están con una animación intermitente en azul, y el motivo de ingreso. Cuenta con el botón **"Ver Flujo Clínico"** que precarga el paciente en el simulador y redirige la vista de inmediato con el drawer cerrado para no estorbar.
   - **Casos Cerrados (Altas Médicas)**: Lista a los pacientes dados de alta (`currentStep === 4`), mostrando su información histórica y diagnóstico final con una tarjeta en verde de "Caso Cerrado". Cuenta con el botón **"Ver Historial de Flujo"** para auditar el expediente completado.
   - **Creación de Casos en Limpio desde Cero**: Se incorporó el botón **"+ Iniciar Caso Nuevo"** en la cabecera de la lista de casos y **"+ Nuevo Caso"** en el simulador. Al pulsarlo, el sistema genera de forma instantánea un nuevo paciente (`PAT-00X`) con datos vacíos predeterminados en paso 0 (Consulta), lo carga como paciente activo en el simulador en limpio, manteniendo el drawer cerrado por defecto para dejar interactuar libremente con el canvas.

4. **Diagrama Autogenerativo, Bifurcado y Secuencial con React Flow (`src/components/WorkflowCanvas.tsx`)**:
   - **Estudios como Círculos Independientes**: En lugar de agrupar todo en un nodo de "Estudios", cada examen solicitado (ej: Hemograma, Bioquímica, Rx, Ecografía) se autogenera como **un círculo independiente en el canvas**.
   - **Trazabilidad de Origen Dinámica (Grid de 3 Columnas)**:
     - **Columna 1 (`x: 100`)**: Nodo de Consulta (Origen principal).
     - **Columna 2 (`x: 480`)**: Estudios diagnósticos y derivaciones directas ordenadas desde la Consulta.
     - **Columna 3 (`x: 820`)**: Derivaciones secundarias. Si la derivación a Hospitalización o Quirófano (Cirugía) se realiza **desde los hallazgos de un estudio específico** (p. ej. tras adjuntar la Radiografía), el nodo de destino se dibuja en la columna 3 y **se conecta gráficamente directo a ese estudio**, revelando la secuencia real del diagnóstico.
   - **Estatus Amarillo (Resultados Pendientes)**: Los estudios recién generados inician en **amarillo/ámbar** indicando que requieren intervención manual. Las líneas de flujo que los conectan se muestran como guiones ámbar animados en movimiento rápido. Al subirse el resultado del estudio o adjuntarse el informe, el círculo y su conector cambian automáticamente a **verde esmeralda (completado)**.

5. **Drawer de Detalles Clínicos e Inputs en Vivo (`src/components/DetailDrawer.tsx`)**:
   - Un panel lateral translúcido que se desliza desde la derecha al hacer clic en cualquiera de los nodos clínicos.
   - **Identificación Editable Completa (Consulta)**: Dentro del panel de *Consulta*, se añadió el bloque de **Ficha de Identificación del Paciente** que permite reescribir y registrar los datos de la mascota desde cero: *Nombre de la mascota*, *Especie* (desplegable Perro/Gato que cambia el avatar y el icono dinámicamente), *Raza*, *Edad*, *Peso* y *Propietario*.
   - **Carga de Archivos de Resultados (Demo de Subida)**: Al entrar a la ficha de cualquier estudio pendiente (círculo amarillo), se muestra una zona de carga interactiva (*Dropzone*).
     - Al hacer clic en la zona, puedes **seleccionar un archivo real** desde tu dispositivo.
     - Al cargar el archivo, se muestra una tarjeta clínica con el nombre real del archivo, tamaño y un botón para eliminarlo.
     - Además, **pre-completa automáticamente** el cuadro de reporte de texto con una interpretación diagnóstica realista según el estudio clínico para agilizar la prueba.
   - **Derivación Directa desde el Estudio**: Desde la ficha de subida de resultados de cualquier estudio, el veterinario tiene la posibilidad de **derivar directamente a Hospitalización y/o Cirugía** en base a los hallazgos. Al marcar estos checks dentro del estudio, los nuevos nodos de hospital/cirugía se dibujan en la columna 3 del canvas conectados a su estudio de origen.
   - **Botón Directo de Dar de Alta (Hospitalización y Cirugía)**: Para flexibilizar la simulación, se implementó en **Hospitalización** (Fase 3) y **Cirugía** (Fase 4) un botón directo para **Dar de Alta al Paciente (Finalizar Caso)**. Si el paciente está hospitalizado y tiene cirugía programada, el drawer le mostrará la doble opción de: avanzar al quirófano (*Finalizar Hosp. e Iniciar Cirugía*) o dar de alta inmediata (*Dar de Alta Directa al Paciente*), finalizando el caso y moviéndolo en caliente a la lista de Casos Cerrados en verde.

---

## Verificación

La aplicación se ejecuta de manera fluida y responsiva.

### Cómo Probar la Aplicación:
1. Inicia el servidor de desarrollo local:
   ```bash
   yarn dev
   ```
2. Abre [http://localhost:5173](http://localhost:5173) en tu navegador.
3. Interactúa con las siguientes funcionalidades:
   - **Pantalla Inicial**: La app abre en el "Listado de Casos".
   - **Iniciar Caso Nuevo**: Haz clic en el botón superior azul **"+ Iniciar Caso Nuevo"**. Serás redirigido al simulador en limpio del `PAT-009` (con el drawer cerrado por defecto).
   - **Llenar Datos**: Haz clic en el círculo **"1. Consulta"** del canvas. Verás la ficha de identificación vacía. Cambia el nombre a "Dante", especie a "Perro", escribe la raza y el propietario. Escribe el motivo, sintomatología y constantes.
   - **Derivar a Estudios**: En la sección inferior, marca "Requerimiento de Estudios Clínicos" y selecciona "Radiografía (Rx) digital". Verás aparecer el círculo en amarillo.
   - **Completar y Dar de Alta desde Hospitalización/Cirugía**: Sube el resultado de la radiografía y marca "Derivar a Hospitalización" dentro de la misma. Avanza el caso a la fase activa de Hospitalización. Abre el círculo de hospitalización y verás el botón verde **"Dar de Alta Directa al Paciente"**. Al pulsarlo, el caso se cerrará de inmediato y volverás a ver a "Dante" en el listado de casos en la sección inferior de **Casos Cerrados (Altas Médicas)**.
