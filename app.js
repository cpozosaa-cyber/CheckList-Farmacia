// Estructura de Checklists por defecto (igual que en la app de Python)
const DEFAULT_CHECKLISTS = {
    "bodega": {
        "diario": { "titulo": "CHECKLIST DIARIO: BODEGA CENTRAL", "secciones": { "1. Tareas de Apertura": ["Verificar orden y limpieza general del área.", "Controlar y registrar temperatura de refrigeradores (mañana).", "Revisar correos y solicitudes de traspaso pendientes."], "2. Tareas de Cierre": ["Controlar y registrar temperatura de refrigeradores (tarde).", "Asegurar que las puertas y accesos queden bien cerrados.", "Dejar preparados despachos para el día siguiente."]}},
        "semanal": { "titulo": "CHECKLIST SEMANAL: BODEGA CENTRAL", "secciones": { "1. Control de Stock": ["Realizar inventario cíclico de medicamentos de alta rotación.", "Verificar fechas de vencimiento próximas (revisar stock que vence en 3-6 meses).", "Revisar y ordenar área de cuarentena o devoluciones."], "2. Mantenimiento": ["Limpieza profunda de estanterías, pasillos y equipos.", "Verificar funcionamiento de lector de códigos y otros equipos."]}},
        "mensual": { "titulo": "CHECKLIST MENSUAL: BODEGA CENTRAL", "secciones": { "1. Administrativo": ["Generar informe de mermas y productos vencidos del mes.", "Consolidar pedidos a proveedores para el próximo mes.", "Archivar guías de despacho y facturas del mes."], "2. Seguridad": ["Revisar estado y vigencia de extintores.", "Asegurar que las vías de evacuación estén despejadas."]}}
    },
    "aps": {
        "diario": { "titulo": "CHECKLIST DIARIO: BOTIQUÍN APS", "secciones": { "1. Tareas Diarias": ["Reposición de stock en estanterías desde bodega interna (cajoneras).", "Cuadratura de caja y sistema (si aplica).", "Verificar y registrar temperatura de refrigerador.", "Limpieza de mesones y área de atención."]}},
        "semanal": { "titulo": "CHECKLIST SEMANAL: BOTIQUÍN APS", "secciones": { "1. Control Semanal": ["Verificar stock de medicamentos críticos y de urgencia.", "Realizar pedido de reposición a Bodega Central.", "Revisar y ordenar recetas archivadas de la semana."]}},
        "mensual": { "titulo": "CHECKLIST MENSUAL: BOTIQUÍN APS", "secciones": { "1. Control Mensual": ["Revisión general de fechas de vencimiento en estanterías.", "Generar reporte de dispensaciones de psicotrópicos y estupefacientes.", "Limpieza profunda de cajoneras y estantes."]}}
    },
    "comunal": {
        "diario": { "titulo": "CHECKLIST DIARIO: FARMACIA COMUNAL", "secciones": { "1. Tareas de Apertura y Cierre": ["Verificar limpieza de góndolas y área de público.", "Realizar arqueo de caja al inicio y final del turno.", "Reponer productos de alta rotación en sala de ventas."], "2. Atención": ["Revisar libro de reclamos y sugerencias.", "Asegurar disponibilidad de folletería e información."]}},
        "semanal": { "titulo": "CHECKLIST SEMANAL: FARMACIA COMUNAL", "secciones": { "1. Tareas Semanales": ["Verificar y reponer material de oficina y bolsas.", "Realizar pedido semanal a Bodega Central.", "Actualizar precios o carteles de ofertas si es necesario."]}},
        "mensual": { "titulo": "CHECKLIST MENSUAL: FARMACIA COMUNAL", "secciones": { "1. Tareas Mensuales": ["Realizar inventario general de la sala de ventas.", "Revisar y retirar productos con vencimiento próximo de las góndolas.", "Analizar informe de ventas del mes."]}}
    }
};

const App = class {
    constructor() {
        this.appView = document.getElementById('app-view');
        this.checklistsData = JSON.parse(JSON.stringify(DEFAULT_CHECKLISTS));
        this.currentArea = null;
        this.currentPeriod = null;
        this.attachedImages = [];
        this.loadedReports = [];
        this.charts = {};

        // Iniciar la aplicación
        this.showView('main-view');
    }

    // --- MANEJO DE VISTAS ---
    showView(viewId) {
        const template = document.getElementById(viewId);
        if (template) {
            this.appView.innerHTML = template.innerHTML;
            if (viewId === 'reports-view') this.renderReportsTable();
            if (viewId === 'admin-view') this.initAdminView();
            if (viewId === 'dashboard-view') this.initDashboardView();
        }
    }

    showPeriodicitySelector(area) {
        this.currentArea = area;
        this.showView('periodicity-selector-view');
        document.getElementById('area-title').textContent = area.charAt(0).toUpperCase() + area.slice(1);
    }

    showChecklist(period) {
        this.currentPeriod = period;
        this.attachedImages = [];
        this.showView('checklist-view');
        
        const checklist = this.checklistsData[this.currentArea][this.currentPeriod];
        document.getElementById('checklist-title').textContent = checklist.titulo;
        document.getElementById('checklist-date').textContent = new Date().toLocaleString('es-CL');

        const container = document.getElementById('checklist-sections-container');
        container.innerHTML = '';
        Object.entries(checklist.secciones).forEach(([sectionTitle, tasks]) => {
            const sectionEl = document.createElement('div');
            sectionEl.className = 'mb-4';
            sectionEl.innerHTML = `<h5 class="bg-light p-2 rounded">${sectionTitle}</h5>`;
            tasks.forEach(task => {
                const taskId = `task-${Math.random().toString(36).substr(2, 9)}`;
                const taskEl = document.createElement('div');
                taskEl.className = 'd-flex justify-content-between align-items-center mb-2 p-2 border-bottom';
                taskEl.innerHTML = `
                    <label for="${taskId}" class="form-check-label flex-grow-1">${task}</label>
                    <select id="${taskId}" class="form-select form-select-sm" style="width: 150px;" onchange="app.updateCompliance()" data-task-name="${task}" data-section-name="${sectionTitle}">
                        <option>No Aplica</option>
                        <option>Cumple</option>
                        <option>Cumple Parcial</option>
                        <option>No Cumple</option>
                    </select>
                `;
                sectionEl.appendChild(taskEl);
            });
            container.appendChild(sectionEl);
        });
        this.updateCompliance();
    }

    // --- LÓGICA DEL CHECKLIST ---
    updateCompliance() {
        const selects = document.querySelectorAll('#checklist-sections-container select');
        let totalEvaluable = 0;
        let score = 0;
        selects.forEach(select => {
            if (select.value === 'Cumple' || select.value === 'Cumple Parcial' || select.value === 'No Cumple') {
                totalEvaluable++;
            }
            if (select.value === 'Cumple') score++;
            if (select.value === 'Cumple Parcial') score += 0.5;
        });
        const percentage = totalEvaluable > 0 ? (score / totalEvaluable * 100) : 0;
        document.getElementById('compliance-percentage').textContent = `${percentage.toFixed(2)}%`;
    }
    
    handleImageUpload(files) {
        const previewContainer = document.getElementById('image-preview-container');
        for (const file of files) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const imgDataUrl = e.target.result;
                this.attachedImages.push({ name: file.name, data: imgDataUrl });
                
                const previewWrapper = document.createElement('div');
                previewWrapper.className = 'image-preview';
                previewWrapper.innerHTML = `
                    <img src="${imgDataUrl}" alt="${file.name}">
                    <button class="remove-image-btn" onclick="app.removeImage('${file.name}', this)">&times;</button>
                `;
                previewContainer.appendChild(previewWrapper);
            };
            reader.readAsDataURL(file);
        }
    }
    
    removeImage(fileName, btnElement) {
        this.attachedImages = this.attachedImages.filter(img => img.name !== fileName);
        btnElement.parentElement.remove();
    }

    saveChecklist() {
        const responsable = document.getElementById('responsable').value.trim();
        if (!responsable) {
            alert('Por favor, ingrese el nombre del responsable.');
            return;
        }

        const now = new Date();
        const data = {
            id: `${this.currentArea}_${this.currentPeriod}_${now.toISOString().replace(/[-:.]/g, '')}`,
            area: this.currentArea,
            periodicidad: this.currentPeriod,
            titulo: this.checklistsData[this.currentArea][this.currentPeriod].titulo,
            responsable: responsable,
            fecha: now.toLocaleString('es-CL'),
            fecha_iso: now.toISOString(),
            resultados: {},
            observaciones: document.getElementById('observaciones').value.trim() || 'Sin observaciones.',
            adjuntos_base64: this.attachedImages.map(img => img.data) // Guardamos imágenes en base64
        };
        
        const selects = document.querySelectorAll('#checklist-sections-container select');
        selects.forEach(select => {
            const section = select.dataset.sectionName;
            const task = select.dataset.taskName;
            if (!data.resultados[section]) {
                data.resultados[section] = {};
            }
            data.resultados[section][task] = select.value;
        });

        // Guardar como archivo JSON
        const blob = new Blob([JSON.stringify(data, null, 4)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${data.id}.json`;
        a.click();
        URL.revokeObjectURL(url);
        
        alert('¡Registro guardado exitosamente!');
        this.showView('main-view');
    }

    // --- LÓGICA DE REPORTES ---
    loadReports(files) {
        this.loadedReports = [];
        const promises = Array.from(files).map(file => {
            return new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = e => {
                    try {
                        const report = JSON.parse(e.target.result);
                        this.loadedReports.push(report);
                        resolve();
                    } catch (err) {
                        console.error(`Error al parsear el archivo ${file.name}:`, err);
                        reject(err);
                    }
                };
                reader.onerror = reject;
                reader.readAsText(file);
            });
        });

        Promise.all(promises)
            .then(() => {
                // Ordenar por fecha más reciente
                this.loadedReports.sort((a, b) => new Date(b.fecha_iso) - new Date(a.fecha_iso));
                this.renderReportsTable();
                this.updateDashboard(); // Actualizar dashboard cuando se cargan nuevos reportes
                document.getElementById('export-excel-btn').disabled = false;
            })
            .catch(err => alert('Hubo un error al cargar uno o más archivos. Revisa la consola para más detalles.'));
    }

    renderReportsTable() {
        const tableBody = document.getElementById('reports-table-body');
        if (!tableBody) return;
        tableBody.innerHTML = '';
        
        if (this.loadedReports.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="6" class="text-center text-muted">Cargue archivos de reporte para ver los datos aquí.</td></tr>';
            return;
        }

        this.loadedReports.forEach(report => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><input type="checkbox" class="report-checkbox" data-report-id="${report.id}"></td>
                <td>${report.fecha}</td>
                <td>${report.area.charAt(0).toUpperCase() + report.area.slice(1)}</td>
                <td>${report.periodicidad.charAt(0).toUpperCase() + report.periodicidad.slice(1)}</td>
                <td>${report.responsable}</td>
                <td><button class="btn btn-sm btn-info" onclick="app.viewReport('${report.id}')">Ver/Exportar PDF</button></td>
            `;
            tableBody.appendChild(tr);
        });
    }
    
    toggleSelectAll(checkbox) {
        document.querySelectorAll('.report-checkbox').forEach(cb => cb.checked = checkbox.checked);
    }

    exportSelectedToCSV() {
        const selectedIds = Array.from(document.querySelectorAll('.report-checkbox:checked')).map(cb => cb.dataset.reportId);
        if (selectedIds.length === 0) {
            alert("Por favor, selecciona al menos un registro para exportar.");
            return;
        }

        const reportsToExport = this.loadedReports.filter(r => selectedIds.includes(r.id));
        let csvContent = "data:text/csv;charset=utf-8,ID Registro,Fecha,Área,Periodicidad,Responsable,Sección,Tarea,Respuesta,Observaciones\n";

        reportsToExport.forEach(data => {
            Object.entries(data.resultados).forEach(([seccion, tareas]) => {
                Object.entries(tareas).forEach(([tarea, estado]) => {
                    const row = [data.id, data.fecha, data.area, data.periodicidad, data.responsable, seccion, `"${tarea}"`, estado, `"${data.observaciones}"`].join(',');
                    csvContent += row + "\n";
                });
            });
        });
        
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `consolidado_checklists_${new Date().toISOString().slice(0,10)}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    viewReport(reportId) {
        const report = this.loadedReports.find(r => r.id === reportId);
        if (!report) return;

        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        
        doc.setFontSize(18);
        doc.text("Registro de Checklist - Unidad de Farmacia", 105, 15, null, null, 'center');
        doc.setFontSize(14);
        doc.text(report.titulo, 105, 25, null, null, 'center');
        
        doc.setFontSize(11);
        doc.text(`Fecha y Hora: ${report.fecha}`, 14, 40);
        doc.text(`Realizado por: ${report.responsable}`, 14, 47);

        let yPos = 60;
        Object.entries(report.resultados).forEach(([seccion, tareas]) => {
            if (yPos > 250) { doc.addPage(); yPos = 20; }
            doc.setFont(undefined, 'bold');
            doc.text(seccion, 14, yPos);
            yPos += 7;
            doc.setFont(undefined, 'normal');
            Object.entries(tareas).forEach(([tarea, estado]) => {
                if (yPos > 270) { doc.addPage(); yPos = 20; }
                doc.text(`[${estado}] ${tarea}`, 20, yPos, { maxWidth: 170 });
                yPos += 10;
            });
            yPos += 5;
        });
        
        if (yPos > 250) { doc.addPage(); yPos = 20; }
        doc.setFont(undefined, 'bold');
        doc.text('Observaciones:', 14, yPos);
        yPos += 7;
        doc.setFont(undefined, 'normal');
        const obsLines = doc.splitTextToSize(report.observaciones, 180);
        doc.text(obsLines, 14, yPos);
        
        // No se adjuntan las imágenes al PDF por simplicidad en esta versión web.
        
        doc.save(`checklist_${report.area}_${report.periodicidad}_${report.fecha.split(' ')[0]}.pdf`);
    }

    // --- LÓGICA DEL DASHBOARD ---
    initDashboardView() {
        this.updateDashboard();
    }

    updateDashboard() {
        if (this.charts['monthly']) this.charts['monthly'].destroy();
        if (this.charts['weekly']) this.charts['weekly'].destroy();
        if (this.charts['daily']) this.charts['daily'].destroy();

        const processData = (groupBy) => {
            const data = {};
            this.loadedReports.forEach(report => {
                const date = new Date(report.fecha_iso);
                let key;
                if (groupBy === 'month') key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
                if (groupBy === 'week') {
                    const firstDay = new Date(date.setDate(date.getDate() - date.getDay()));
                    key = `${firstDay.getFullYear()}-${String(firstDay.getMonth() + 1).padStart(2, '0')}-${String(firstDay.getDate()).padStart(2, '0')}`;
                }
                if (groupBy === 'day') key = date.toISOString().slice(0, 10);

                if (!data[key]) data[key] = {};
                if (!data[key][report.area]) data[key][report.area] = { score: 0, total: 0 };

                Object.values(report.resultados).forEach(tasks => {
                    Object.values(tasks).forEach(status => {
                        if (['Cumple', 'Cumple Parcial', 'No Cumple'].includes(status)) {
                            data[key][report.area].total++;
                            if (status === 'Cumple') data[key][report.area].score++;
                            if (status === 'Cumple Parcial') data[key][report.area].score += 0.5;
                        }
                    });
                });
            });
            
            const labels = [...new Set(Object.keys(data))].sort();
            const datasets = {};
            
            labels.forEach(label => {
                Object.entries(data[label]).forEach(([area, values]) => {
                    if (!datasets[area]) datasets[area] = { label: area.charAt(0).toUpperCase() + area.slice(1), data: [], backgroundColor: this.getColorForArea(area) };
                    const percentage = values.total > 0 ? (values.score / values.total) * 100 : 0;
                    datasets[area].data.push(percentage);
                });
            });
            
            return { labels, datasets: Object.values(datasets) };
        };

        this.renderChart('monthly-chart', 'month', processData('month'));
        this.renderChart('weekly-chart', 'week', processData('week'));
        this.renderChart('daily-chart', 'day', processData('day'));
    }

    renderChart(canvasId, type, data) {
        const ctx = document.getElementById(canvasId);
        if (!ctx) return;
        this.charts[type] = new Chart(ctx, {
            type: 'bar',
            data: data,
            options: {
                responsive: true,
                scales: { y: { beginAtZero: true, max: 100, ticks: { callback: value => `${value}%`} }},
                plugins: {
                    title: { display: false },
                    tooltip: { callbacks: { label: context => `${context.dataset.label}: ${context.parsed.y.toFixed(2)}%` } }
                }
            }
        });
    }

    getColorForArea(area) {
        switch(area) {
            case 'bodega': return 'rgba(54, 162, 235, 0.7)';
            case 'aps': return 'rgba(255, 99, 132, 0.7)';
            case 'comunal': return 'rgba(75, 192, 192, 0.7)';
            default: return 'rgba(201, 203, 207, 0.7)';
        }
    }

    // --- LÓGICA DE ADMINISTRACIÓN ---
    initAdminView() {
        const areaSelect = document.getElementById('admin-area');
        areaSelect.innerHTML = '<option selected disabled>Seleccione un área...</option>';
        Object.keys(this.checklistsData).forEach(area => {
            const option = document.createElement('option');
            option.value = area;
            option.textContent = area.charAt(0).toUpperCase() + area.slice(1);
            areaSelect.appendChild(option);
        });
    }
    
    adminSelectArea(area) {
        const periodSelect = document.getElementById('admin-period');
        periodSelect.innerHTML = '<option selected disabled>Seleccione periodicidad...</option>';
        periodSelect.disabled = false;
        Object.keys(this.checklistsData[area]).forEach(period => {
            const option = document.createElement('option');
            option.value = period;
            option.textContent = period.charAt(0).toUpperCase() + period.slice(1);
            periodSelect.appendChild(option);
        });
        document.getElementById('admin-tasks-container').innerHTML = '';
    }
    
    adminPopulateTasks() {
        const area = document.getElementById('admin-area').value;
        const period = document.getElementById('admin-period').value;
        const container = document.getElementById('admin-tasks-container');
        container.innerHTML = '';
        
        const checklist = this.checklistsData[area][period];
        
        Object.entries(checklist.secciones).forEach(([section, tasks]) => {
            const sectionEl = document.createElement('div');
            sectionEl.className = 'card mb-3';
            sectionEl.innerHTML = `
                <div class="card-header d-flex justify-content-between align-items-center">
                    <input type="text" class="form-control-plaintext fw-bold" value="${section}" onchange="app.adminUpdateSectionName('${area}', '${period}', '${section}', this.value)">
                    <button class="btn btn-sm btn-outline-danger" onclick="app.adminDeleteSection('${area}', '${period}', '${section}')">Eliminar Sección</button>
                </div>
                <ul class="list-group list-group-flush">
                    ${tasks.map((task, index) => `
                        <li class="list-group-item task-item">
                            <input type="text" class="form-control-plaintext" value="${task}" onchange="app.adminUpdateTask('${area}', '${period}', '${section}', ${index}, this.value)">
                            <button class="btn btn-sm btn-link text-danger" onclick="app.adminDeleteTask('${area}', '${period}', '${section}', ${index})">✖</button>
                        </li>
                    `).join('')}
                    <li class="list-group-item">
                        <button class="btn btn-sm btn-link" onclick="app.adminAddTask('${area}', '${period}', '${section}')">+ Añadir Tarea</button>
                    </li>
                </ul>
            `;
            container.appendChild(sectionEl);
        });
        
        const addSectionBtn = document.createElement('button');
        addSectionBtn.className = 'btn btn-outline-primary mt-2';
        addSectionBtn.textContent = '+ Añadir Nueva Sección';
        addSectionBtn.onclick = () => this.adminAddSection(area, period);
        container.appendChild(addSectionBtn);
    }

    adminUpdateSectionName(area, period, oldName, newName) {
        if (!newName.trim()) {
            alert("El nombre de la sección no puede estar vacío.");
            this.adminPopulateTasks();
            return;
        }
        const tasks = this.checklistsData[area][period].secciones[oldName];
        delete this.checklistsData[area][period].secciones[oldName];
        this.checklistsData[area][period].secciones[newName] = tasks;
        this.adminPopulateTasks();
    }
    
    adminDeleteSection(area, period, section) {
        if (confirm(`¿Seguro que quieres eliminar la sección "${section}" y todas sus tareas?`)) {
            delete this.checklistsData[area][period].secciones[section];
            this.adminPopulateTasks();
        }
    }
    
    adminAddSection(area, period) {
        const newSectionName = prompt("Nombre de la nueva sección:");
        if (newSectionName && newSectionName.trim()) {
            this.checklistsData[area][period].secciones[newSectionName] = [];
            this.adminPopulateTasks();
        }
    }

    adminUpdateTask(area, period, section, index, newValue) {
        if (!newValue.trim()) {
            alert("El texto de la tarea no puede estar vacío.");
            this.adminPopulateTasks();
            return;
        }
        this.checklistsData[area][period].secciones[section][index] = newValue;
    }
    
    adminDeleteTask(area, period, section, index) {
        this.checklistsData[area][period].secciones[section].splice(index, 1);
        this.adminPopulateTasks();
    }
    
    adminAddTask(area, period, section) {
        const newTask = prompt("Texto de la nueva tarea:");
        if (newTask && newTask.trim()) {
            this.checklistsData[area][period].secciones[section].push(newTask);
            this.adminPopulateTasks();
        }
    }

    downloadChecklistsJSON() {
        const blob = new Blob([JSON.stringify(this.checklistsData, null, 4)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `checklists_actualizado.json`;
        a.click();
        URL.revokeObjectURL(url);
        alert('La plantilla actualizada se ha descargado. Puedes usar este archivo en la aplicación de escritorio.');
    }
};

// Instanciar y arrancar la aplicación cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    window.app = new App();
});