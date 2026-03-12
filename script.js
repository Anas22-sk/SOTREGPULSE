// --- VARIABLES ET DONNÉES ---
let map;
let requests = []; // Liste des tickets/demandes de mécanicien

const fleetData = [
    // Flotte Disponible
    { vehicule: "22401", type: "Bus 01", categorie: "Aucune", anomalie: "RAS", etat: "Disponible", coords: [32.8820, -6.9120], temp: "85°C (Normal)" },
    { vehicule: "22422", type: "Bus 02", categorie: "Aucune", anomalie: "RAS", etat: "Disponible", coords: [32.8750, -6.8920], temp: "82°C (Normal)" },
    { vehicule: "22424", type: "Bus 03", categorie: "Aucune", anomalie: "RAS", etat: "Disponible", coords: [32.8910, -6.9020], temp: "86°C (Normal)" },
    { vehicule: "22425", type: "Bus 04", categorie: "Aucune", anomalie: "RAS", etat: "Disponible", coords: [32.8800, -6.9050], temp: "80°C (Normal)" },

    // Anomalies (À l'arrêt / En Réparation)
    { vehicule: "22481", type: "Bus 05", categorie: "Anomalie journée", anomalie: "problème de démarrage + fuite de liquide de refroidissement", etat: "À l'arrêt", coords: [32.8850, -6.9100], temp: "95°C (Surchauffe)", temphigh: true },
    { vehicule: "22420", type: "Bus 06", categorie: "Anomalie journée", anomalie: "le feux rouge coté droite et veilleuse coté gauche sont éteintes", etat: "À l'arrêt", coords: [32.8780, -6.8950], temp: "88°C (Normal)" },
    { vehicule: "22427", type: "Bus 07", categorie: "Anomalie journée", anomalie: "surchauffe du moteur", etat: "À l'arrêt", coords: [32.8900, -6.9050], temp: "105°C (Critique)", temphigh: true },
    { vehicule: "22478", type: "Bus 08", categorie: "Anomalie journée", anomalie: "retardeur ne pas fonctionner + pédale de frein coincé", etat: "À l'arrêt", coords: [32.8870, -6.9200], temp: "89°C (Normal)" },
    { vehicule: "22471", type: "Bus 09", categorie: "Anomalie journée", anomalie: "problème de system de suspension", etat: "À l'arrêt", coords: [32.8720, -6.9150], temp: "82°C (Normal)" },
    { vehicule: "22466", type: "Bus 10", categorie: "Anomalie antérieure", anomalie: "accidenté", etat: "À l'arrêt", coords: [32.8700, -6.9150], temp: "N/A" },
    { vehicule: "22423", type: "Bus 11", categorie: "Anomalie antérieure", anomalie: "accidenté", etat: "À l'arrêt", coords: [32.8810, -6.9300], temp: "N/A" }
];


// --- GESTION DES ONGLETS DE CONNEXION ---
function switchLogin(type) {
    if (type === 'admin') {
        document.getElementById('tab-admin').classList.add('active');
        document.getElementById('tab-mech').classList.remove('active');
        document.getElementById('form-admin').classList.remove('hidden');
        document.getElementById('form-mech').classList.add('hidden');
    } else {
        document.getElementById('tab-mech').classList.add('active');
        document.getElementById('tab-admin').classList.remove('active');
        document.getElementById('form-mech').classList.remove('hidden');
        document.getElementById('form-admin').classList.add('hidden');
    }
}


// --- GESTION CONNEXION ---
function handleLogin(role) {
    if (role === 'admin') {
        const user = document.getElementById('username-admin').value.trim().toLowerCase();
        const pass = document.getElementById('password-admin').value;
        if (user === "admin" && pass === "admin123") {
            document.getElementById('login-screen').classList.add('hidden');
            document.getElementById('main-dashboard').classList.remove('hidden');
            renderAdminTable();
        } else {
            alert("Accès refusé. Veuillez utiliser Identifiant: admin / MDP: admin123");
        }
    } else if (role === 'mech') {
        const user = document.getElementById('username-mech').value.trim().toLowerCase();
        const pass = document.getElementById('password-mech').value;
        if (user === "mec" && pass === "1234") {
            document.getElementById('login-screen').classList.add('hidden');
            document.getElementById('mechanic-dashboard').classList.remove('hidden');
            renderMechTables();
        } else {
            alert("Accès refusé. Veuillez utiliser Matricule: mec / PIN: 1234");
        }
    }
}

function handleLogout() {
    location.reload(); 
}

// Permettre la validation par touche "Entrée" sur les deux formulaires
document.getElementById('password-admin').addEventListener('keypress', function (e) { if (e.key === 'Enter') handleLogin('admin'); });
document.getElementById('password-mech').addEventListener('keypress', function (e) { if (e.key === 'Enter') handleLogin('mech'); });


// --- RENDU TABLEAU (ADMINISTRATEUR) ---
function renderAdminTable() {
    const tbody = document.getElementById('fleet-body-admin');
    const mechSelect = document.getElementById('mech-vehicule');
    tbody.innerHTML = "";
    
    // Vider et remplir le select du modal
    mechSelect.innerHTML = '<option value="">Sélectionner un véhicule</option>';
    
    fleetData.forEach(item => {
        const row = document.createElement('tr');
        const isDisponible = item.etat === "Disponible";
        
        let bgCat = isDisponible ? "#e8f8f5" : (item.categorie === "Anomalie journée" ? "#e8f4fd" : "#fdedec");
        let colorCat = isDisponible ? "#1abc9c" : (item.categorie === "Anomalie journée" ? "#2980b9" : "#c0392b");

        row.innerHTML = `
            <td><strong>${item.vehicule}</strong></td>
            <td>${item.type}</td>
            <td style="max-width: 300px; line-height: 1.4;">${item.anomalie}</td>
            <td><span style="background:${bgCat}; color:${colorCat}; padding:4px 8px; border-radius:4px; font-size:12px; font-weight:600;">${item.categorie}</span></td>
            <td><span class="etat-badge ${isDisponible ? 'disponible' : 'arret'}">${item.etat}</span></td>
            <td>
                <button class="btn-action btn-sm" style="background:#3498db;" onclick="openMap('${item.vehicule}')">📍 Position</button>
            </td>
        `;
        tbody.appendChild(row);

        const opt = document.createElement('option');
        opt.value = item.vehicule;
        opt.innerText = item.vehicule + " (" + item.etat + ")";
        mechSelect.appendChild(opt);
    });
}


// --- GESTION DEMANDE DE MÉCANICIEN (ADMINISTRATEUR) ---
function openMechanicRequest() {
    document.getElementById('mechanic-modal').classList.remove('hidden');
}

function closeMechanicRequest() {
    document.getElementById('mechanic-modal').classList.add('hidden');
    document.getElementById('mech-vehicule').value = "";
    document.getElementById('mech-urgency').value = "Basse";
    document.getElementById('mech-desc').value = "";
}

function submitMechanicRequest() {
    const veh = document.getElementById('mech-vehicule').value;
    const urg = document.getElementById('mech-urgency').value;
    const desc = document.getElementById('mech-desc').value;
    
    if (!veh || !desc.trim()) {
        alert("Veuillez remplir tous les champs (Véhicule et Description).");
        return;
    }
    
    // Ajout du ticket dans le tableau des requêtes
    const ticketId = "TKT-" + Math.floor(Math.random() * 9000 + 1000);
    requests.push({ id: ticketId, vehicule: veh, urgence: urg, description: desc });
    
    // Mettre à jour le statut du véhicule s'il était disponible
    const bus = fleetData.find(b => b.vehicule === veh);
    if(bus && bus.etat === "Disponible") {
        bus.etat = "À l'arrêt";
        bus.anomalie = desc;
        bus.categorie = "Anomalie journée";
    }

    alert("✅ Ticket " + ticketId + " envoyé à l'équipe maintenance pour le véhicule " + veh + " !");
    closeMechanicRequest();
    renderAdminTable(); // Rafraîchir l'affichage admin
}


// --- RENDU TABLEAUX (MÉCANICIEN) ---
function renderMechTables() {
    // 1. Rendu des requêtes (tickets)
    const reqBody = document.getElementById('requests-body');
    reqBody.innerHTML = "";
    
    if(requests.length === 0) {
        reqBody.innerHTML = `<tr><td colspan="5" style="text-align:center; padding:30px; color:#7f8c8d;">Aucune intervention demandée pour le moment.</td></tr>`;
    } else {
        requests.forEach((req, index) => {
            const tr = document.createElement('tr');
            let urgColor = req.urgence === "Haute" ? "#c0392b" : (req.urgence === "Moyenne" ? "#d35400" : "#27ae60");
            let urgBg = req.urgence === "Haute" ? "#fdedec" : (req.urgence === "Moyenne" ? "#fdf2e9" : "#eaeded");

            tr.innerHTML = `
                <td><strong>${req.id}</strong></td>
                <td><strong>${req.vehicule}</strong></td>
                <td><span class="urgency-badge" style="background:${urgBg}; color:${urgColor};">${req.urgence}</span></td>
                <td>${req.description}</td>
                <td>
                    <button class="btn-action btn-sm" style="background:#3498db;" onclick="acceptTicket(${index})">Prendre en charge</button>
                </td>
            `;
            reqBody.appendChild(tr);
        });
    }

    // 2. Rendu de la flotte en panne
    const fleetBody = document.getElementById('fleet-body-mech');
    fleetBody.innerHTML = "";
    
    const busEnPanne = fleetData.filter(b => b.etat === "À l'arrêt");
    
    busEnPanne.forEach(bus => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>${bus.vehicule}</strong></td>
            <td>${bus.type}</td>
            <td style="color:#e74c3c;">${bus.anomalie}</td>
            <td><span class="etat-badge arret">En atelier</span></td>
            <td>
                <button class="btn-action btn-sm" style="background:#2ecc71;" onclick="completeMaintenance('${bus.vehicule}')">✅ Réparé</button>
            </td>
        `;
        fleetBody.appendChild(tr);
    });
}

function acceptTicket(index) {
    const ticket = requests[index];
    alert("Vous avez pris en charge le ticket " + ticket.id + " pour le bus " + ticket.vehicule);
    requests.splice(index, 1); // Retire le ticket
    renderMechTables(); // Rafraichit
}

function completeMaintenance(vehiculeId) {
    const confirmRep = confirm("Confirmez-vous que la maintenance du véhicule " + vehiculeId + " est finalisée ?");
    if(confirmRep) {
        const bus = fleetData.find(b => b.vehicule === vehiculeId);
        if(bus) {
            bus.etat = "Disponible";
            bus.anomalie = "RAS";
            bus.categorie = "Aucune";
            bus.temp = "85°C (Normal)";
            bus.temphigh = false;
            alert("Véhicule " + vehiculeId + " remis en service !");
            renderMechTables();
        }
    }
}


// --- GESTION DE LA CARTE (ADMIN UNIQUEMENT) ---
function openMap(vehiculeId) {
    const bus = fleetData.find(b => b.vehicule === vehiculeId);
    if (!bus) return;

    document.getElementById('map-section').classList.remove('hidden');
    document.getElementById('target-bus').innerText = "Position du Véhicule - " + bus.vehicule;
    
    const tempBadge = document.getElementById('bus-temp');
    tempBadge.innerHTML = "🌡️ <strong>T° Moteur:</strong> " + bus.temp;
    tempBadge.style.borderLeftColor = bus.temphigh ? "#c0392b" : (bus.temp !== "N/A" ? "#2ecc71" : "#95a5a6");

    if (!map) {
        map = L.map('map').setView(bus.coords, 14);
        L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png').addTo(map);
    } else {
        map.setView(bus.coords, 14);
    }

    map.eachLayer(l => { if (l instanceof L.Marker || l instanceof L.CircleMarker) map.removeLayer(l); });
    
    const color = bus.etat === "Disponible" ? "#2ecc71" : "#e74c3c";
    L.circleMarker(bus.coords, { radius: 10, fillColor: color, color: "#fff", fillOpacity: 1 }).addTo(map)
        .bindPopup("<strong>Véhicule:</strong> " + bus.vehicule + "<br><strong>État:</strong> " + bus.etat + "<br><strong>T°:</strong> " + bus.temp)
        .openPopup();

    setTimeout(() => { 
        map.invalidateSize(); 
        window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' }); 
    }, 100);
}

function closeMap() {
    document.getElementById('map-section').classList.add('hidden');
}