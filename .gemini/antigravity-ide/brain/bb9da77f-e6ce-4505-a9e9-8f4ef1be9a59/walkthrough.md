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
   - **Casos Abiertos (En Proceso)**: Lista a las mascotas que se encuentran actualmente en tratamiento (`currentStep < 4`), mostrando su nombre, especie/raza, ID, la **fase activa exacta** en la que están con una animación intermitente en azul, y el motivo de ingreso. Cuenta con el botón **"Ver Flujo Clínico"** que precarga el paciente en el simulador y redirige la vista de inmediato.
   - **Casos Cerrados (Altas Médicas)**: Lista a los pacientes dados de alta (`currentStep === 4`), mostrando su información histórica y diagnóstico final con una tarjeta en verde de "Caso Cerrado". Cuenta con el botón **"Ver Historial de Flujo"** para auditar el expediente completado.

4. **Diagrama Autogenerativo, Bifurcado y Secuencial con React Flow (`src/components/WorkflowCanvas.tsx`)**:
   - **Estudios como Círculos Independientes**: En lugar de agrupar todo en un nodo de "Estudios", cada examen solicitado (ej: Hemograma, Bioquímica, Rx, Ecografía) se autogenera como **un círculo independiente en el canvas**.
   - **Trazabilidad de Origen Dinámica (Grid de 3 Columnas)**:
     - **Columna 1 (`x: 100`)**: Nodo de Consulta (Origen principal).
     - **Columna 2 (`x: 480`)**: Estudios diagnósticos y derivaciones directas ordenadas desde la Consulta.
     - **Columna 3 (`x: 820`)**: Derivaciones secundarias. Si la derivación a Hospitalización o Quirófano (Cirugía) se realiza **desde los hallazgos de un estudio específico** (p. ej. tras adjuntar la Radiografía), el nodo de destino se dibuja en la columna 3 y **se conecta gráficamente directo a ese estudio**, revelando la secuencia real del diagnóstico.
   - **Estatus Amarillo (Resultados Pendientes)**: Los estudios recién generados inician en **amarillo/ámbar** indicando que requieren intervención manual. Las líneas de flujo que los conectan se muestran como guiones ámbar animados en movimiento rápido. Al subirse el resultado del estudio o adjuntarse el informe, el círculo y su conector cambian automáticamente a **verde esmeralda (completado)**.

5. **Drawer de Detalles Clínicos e Inputs en Vivo (`src/components/DetailDrawer.tsx`)**:
   - Un panel lateral translúcido que se desliza desde la derecha al hacer clic en cualquiera de los nodos clínicos.
   - **Carga de Archivos de Resultados (Demo de Subida)**: Al entrar a la ficha de cualquier estudio pendiente (círculo amarillo), se muestra una zona de carga interactiva (*Dropzone*).
     - Al hacer clic en la zona, puedes **seleccionar un archivo real** desde tu dispositivo.
     - Al cargar el archivo, se muestra una tarjeta clínica con el nombre real del archivo, tamaño y un botón para eliminarlo.
     - Además, **pre-completa automáticamente** el cuadro de reporte de texto con una interpretación diagnóstica realista según el estudio clínico para agilizar la prueba.
   - **Derivación Directa desde el Estudio**: Desde la ficha de subida de resultados de cualquier estudio, el veterinario tiene la posibilidad de **derivar directamente a Hospitalización y/o Cirugía** en base a los hallazgos. Al marcar estos checks dentro del estudio, los nuevos nodos de hospital/cirugía se dibujan en la columna 3 del canvas conectados a su estudio de origen.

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
   - **Listado de Casos**: Al ingresar a la web, ve a la pestaña "Listado de Casos". Verás los casos en Consulta en la sección de casos abiertos.
   - **Seleccionar Paciente**: Pulsa el botón "Ver Flujo Clínico" en la tarjeta de Rocky o Max. La pestaña cambiará automáticamente a "Simulador Flujo" y cargará su caso.
   - **Derivar a Estudios**: Abre el detalle de *Consulta* y marca **"Requerimiento de Estudios Clínicos"**.
   - **Seleccionar Estudios Específicos**: Marca **"Hemograma completo"** y **"Radiografía (Rx) digital"**. Verás cómo aparecen dos círculos independientes de estudios en amarillo en la columna 2.
   - **Subir Archivo de Resultados**: Haz clic en el círculo amarillo de **Hemograma completo**. Haz clic en la zona de subida (con icono de nube saltarina) y selecciona cualquier archivo o imagen. Verás aparecer la tarjeta del archivo en verde y un pre-llenado clínico en la caja de resultados. Pulsa **"Registrar y Completar Estudio"**. El círculo del canvas cambiará instantáneamente a verde.
   - **Derivar desde el Estudio**: Haz clic en el círculo de **Radiografía (Rx) digital**, simula la subida y marca **"Derivar a Cirugía"** dentro de su panel. Mágicamente aparecerá el círculo de Cirugía en la **columna 3** (a la derecha) y verás cómo el conector nace **desde el círculo de Radiografía digital** (su origen real), no desde la consulta.
   - **Completar y Dar de Alta**: Avanza el caso hasta darle el alta médica (Alta). Si vuelves a la pestaña "Listado de Casos", verás que la tarjeta del paciente se ha movido automáticamente a la sección inferior de **Casos Cerrados (Altas Médicas)** en color verde.
