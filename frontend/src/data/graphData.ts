import type { Node, Hospital, Ambulance, Edge, GraphData } from '../types';

// ─── 70 Junction Nodes ───────────────────────────────────────────────────────
export const JUNCTIONS: Node[] = [
  { id: 'j01', name: 'Hitech City',          lat: 17.4474, lng: 78.3764, type: 'junction' },
  { id: 'j02', name: 'Madhapur',             lat: 17.4488, lng: 78.3914, type: 'junction' },
  { id: 'j03', name: 'Gachibowli',           lat: 17.4197, lng: 78.3554, type: 'junction' },
  { id: 'j04', name: 'Kondapur',             lat: 17.4638, lng: 78.3638, type: 'junction' },
  { id: 'j05', name: 'Kokapet',              lat: 17.3978, lng: 78.3318, type: 'junction' },
  { id: 'j06', name: 'Narsingi',             lat: 17.3828, lng: 78.3468, type: 'junction' },
  { id: 'j07', name: 'Nanakramguda',         lat: 17.4118, lng: 78.3718, type: 'junction' },
  { id: 'j08', name: 'Financial District',   lat: 17.4178, lng: 78.3448, type: 'junction' },
  { id: 'j09', name: 'Manikonda',            lat: 17.3948, lng: 78.3878, type: 'junction' },
  { id: 'j10', name: 'Puppalaguda',          lat: 17.3778, lng: 78.3758, type: 'junction' },
  { id: 'j11', name: 'Nallagandla',          lat: 17.4538, lng: 78.3468, type: 'junction' },
  { id: 'j12', name: 'Tellapur',             lat: 17.4368, lng: 78.3308, type: 'junction' },
  { id: 'j13', name: 'Miyapur',              lat: 17.4958, lng: 78.3658, type: 'junction' },
  { id: 'j14', name: 'Kukatpally',           lat: 17.4838, lng: 78.3958, type: 'junction' },
  { id: 'j15', name: 'KPHB',                lat: 17.4708, lng: 78.3848, type: 'junction' },
  { id: 'j16', name: 'Bachupally',           lat: 17.5128, lng: 78.3848, type: 'junction' },
  { id: 'j17', name: 'Kompally',             lat: 17.5428, lng: 78.4568, type: 'junction' },
  { id: 'j18', name: 'Nizampet',             lat: 17.5018, lng: 78.4118, type: 'junction' },
  { id: 'j19', name: 'Balanagar',            lat: 17.4728, lng: 78.4318, type: 'junction' },
  { id: 'j20', name: 'Sanathnagar',          lat: 17.4548, lng: 78.4218, type: 'junction' },
  { id: 'j21', name: 'Ameerpet',             lat: 17.4374, lng: 78.4474, type: 'junction' },
  { id: 'j22', name: 'SR Nagar',             lat: 17.4408, lng: 78.4328, type: 'junction' },
  { id: 'j23', name: 'Begumpet',             lat: 17.4434, lng: 78.4624, type: 'junction' },
  { id: 'j24', name: 'Somajiguda',           lat: 17.4228, lng: 78.4558, type: 'junction' },
  { id: 'j25', name: 'Khairatabad',          lat: 17.4168, lng: 78.4608, type: 'junction' },
  { id: 'j26', name: 'Lakdikapul',           lat: 17.3998, lng: 78.4618, type: 'junction' },
  { id: 'j27', name: 'Mehdipatnam',          lat: 17.3928, lng: 78.4328, type: 'junction' },
  { id: 'j28', name: 'Tolichowki',           lat: 17.4008, lng: 78.4098, type: 'junction' },
  { id: 'j29', name: 'Masab Tank',           lat: 17.3978, lng: 78.4538, type: 'junction' },
  { id: 'j30', name: 'Erragadda',            lat: 17.4608, lng: 78.4398, type: 'junction' },
  { id: 'j31', name: 'Uppal',               lat: 17.4038, lng: 78.5578, type: 'junction' },
  { id: 'j32', name: 'Nacharam',             lat: 17.4138, lng: 78.5458, type: 'junction' },
  { id: 'j33', name: 'Habsiguda',            lat: 17.4088, lng: 78.5268, type: 'junction' },
  { id: 'j34', name: 'Tarnaka',              lat: 17.4248, lng: 78.5308, type: 'junction' },
  { id: 'j35', name: 'Malkajgiri',           lat: 17.4538, lng: 78.5218, type: 'junction' },
  { id: 'j36', name: 'Secunderabad',         lat: 17.4399, lng: 78.4983, type: 'junction' },
  { id: 'j37', name: 'Alwal',               lat: 17.5028, lng: 78.4978, type: 'junction' },
  { id: 'j38', name: 'Neredmet',             lat: 17.4738, lng: 78.5058, type: 'junction' },
  { id: 'j39', name: 'Paradise Circle',      lat: 17.4438, lng: 78.4988, type: 'junction' },
  { id: 'j40', name: 'Trimulgherry',         lat: 17.4638, lng: 78.5108, type: 'junction' },
  { id: 'j41', name: 'LB Nagar',            lat: 17.3478, lng: 78.5458, type: 'junction' },
  { id: 'j42', name: 'Dilsukhnagar',         lat: 17.3668, lng: 78.5238, type: 'junction' },
  { id: 'j43', name: 'Kothapet',             lat: 17.3568, lng: 78.5088, type: 'junction' },
  { id: 'j44', name: 'Malakpet',             lat: 17.3688, lng: 78.4978, type: 'junction' },
  { id: 'j45', name: 'Charminar',            lat: 17.3598, lng: 78.4718, type: 'junction' },
  { id: 'j46', name: 'Falaknuma',            lat: 17.3288, lng: 78.4668, type: 'junction' },
  { id: 'j47', name: 'Attapur',              lat: 17.3598, lng: 78.4248, type: 'junction' },
  { id: 'j48', name: 'Rajendranagar',        lat: 17.3198, lng: 78.4148, type: 'junction' },
  { id: 'j49', name: 'Shamshabad',           lat: 17.2478, lng: 78.4288, type: 'junction' },
  { id: 'j50', name: 'Karmanghat',           lat: 17.3428, lng: 78.5348, type: 'junction' },
  { id: 'j51', name: 'Abids',               lat: 17.3818, lng: 78.4728, type: 'junction' },
  { id: 'j52', name: 'Koti',                lat: 17.3868, lng: 78.4858, type: 'junction' },
  { id: 'j53', name: 'Nampally',             lat: 17.3938, lng: 78.4688, type: 'junction' },
  { id: 'j54', name: 'Musheerabad',          lat: 17.4178, lng: 78.4918, type: 'junction' },
  { id: 'j55', name: 'Narayanguda',          lat: 17.3938, lng: 78.4868, type: 'junction' },
  { id: 'j56', name: 'Himayatnagar',         lat: 17.4028, lng: 78.4798, type: 'junction' },
  { id: 'j57', name: 'Hyderguda',            lat: 17.3858, lng: 78.4628, type: 'junction' },
  { id: 'j58', name: 'Bahadurpura',          lat: 17.3628, lng: 78.4818, type: 'junction' },
  { id: 'j59', name: 'Chandrayangutta',      lat: 17.3358, lng: 78.4908, type: 'junction' },
  { id: 'j60', name: 'Vanasthalipuram',      lat: 17.3528, lng: 78.5648, type: 'junction' },
  { id: 'j61', name: 'Film Nagar',           lat: 17.4098, lng: 78.4188, type: 'junction' },
  { id: 'j62', name: 'Jubilee Hills',        lat: 17.4308, lng: 78.4058, type: 'junction' },
  { id: 'j63', name: 'Banjara Hills',        lat: 17.4148, lng: 78.4448, type: 'junction' },
  { id: 'j64', name: 'Punjagutta',           lat: 17.4328, lng: 78.4498, type: 'junction' },
  { id: 'j65', name: 'Yousufguda',           lat: 17.4268, lng: 78.4278, type: 'junction' },
  { id: 'j66', name: 'Humayunnagar',         lat: 17.4018, lng: 78.4468, type: 'junction' },
  { id: 'j67', name: 'Saroornagar',          lat: 17.3428, lng: 78.5108, type: 'junction' },
  { id: 'j68', name: 'Santoshnagar',         lat: 17.3528, lng: 78.4918, type: 'junction' },
  { id: 'j69', name: 'Bowenpally',           lat: 17.4868, lng: 78.4638, type: 'junction' },
  { id: 'j70', name: 'Sainikpuri',           lat: 17.4868, lng: 78.5298, type: 'junction' },
];

// ─── 20 Hospitals ─────────────────────────────────────────────────────────────
export const HOSPITALS: Hospital[] = [
  { id: 'h01', name: 'NIMS',                      lat: 17.4318, lng: 78.4664, type: 'hospital', specialty: 'Neuro',          capacity: 300 },
  { id: 'h02', name: 'Apollo Jubilee Hills',       lat: 17.4302, lng: 78.4048, type: 'hospital', specialty: 'Cardiac',        capacity: 250 },
  { id: 'h03', name: 'Yashoda Secunderabad',       lat: 17.4439, lng: 78.4982, type: 'hospital', specialty: 'Trauma',         capacity: 200 },
  { id: 'h04', name: 'Care Banjara Hills',         lat: 17.4146, lng: 78.4448, type: 'hospital', specialty: 'General',        capacity: 150 },
  { id: 'h05', name: 'Omega Hitech City',          lat: 17.4464, lng: 78.3734, type: 'hospital', specialty: 'Cardiac',        capacity: 120 },
  { id: 'h06', name: 'Global Tarnaka',             lat: 17.4240, lng: 78.5279, type: 'hospital', specialty: 'Trauma',         capacity: 180 },
  { id: 'h07', name: 'AIG Gachibowli',             lat: 17.4227, lng: 78.3543, type: 'hospital', specialty: 'General',        capacity: 350 },
  { id: 'h08', name: 'Citizens Nallagandla',       lat: 17.4552, lng: 78.3472, type: 'hospital', specialty: 'Maternity',      capacity: 100 },
  { id: 'h09', name: 'Star Kukatpally',            lat: 17.4819, lng: 78.3933, type: 'hospital', specialty: 'Paediatric',     capacity: 130 },
  { id: 'h10', name: 'MaxCure Madhapur',           lat: 17.4498, lng: 78.3853, type: 'hospital', specialty: 'Neuro',          capacity: 160 },
  { id: 'h11', name: 'Apollo LB Nagar',            lat: 17.3467, lng: 78.5438, type: 'hospital', specialty: 'Cardiac',        capacity: 200 },
  { id: 'h12', name: 'Yashoda Somajiguda',         lat: 17.4224, lng: 78.4533, type: 'hospital', specialty: 'Trauma',         capacity: 220 },
  { id: 'h13', name: 'KIMS Gachibowli',            lat: 17.4063, lng: 78.3577, type: 'hospital', specialty: 'General',        capacity: 280 },
  { id: 'h14', name: 'Medanta Begumpet',           lat: 17.4424, lng: 78.4604, type: 'hospital', specialty: 'Cardiac',        capacity: 190 },
  { id: 'h15', name: 'Rainbow Banjara',            lat: 17.4167, lng: 78.4148, type: 'hospital', specialty: 'Paediatric',     capacity: 110 },
  { id: 'h16', name: 'Sunshine Secunderabad',      lat: 17.4567, lng: 78.5103, type: 'hospital', specialty: 'Trauma',         capacity: 170 },
  { id: 'h17', name: 'LVPEI Banjara',              lat: 17.4079, lng: 78.4365, type: 'hospital', specialty: 'Ophthalmology',  capacity: 80  },
  { id: 'h18', name: 'Fernandez Hospital',         lat: 17.3863, lng: 78.4771, type: 'hospital', specialty: 'Maternity',      capacity: 90  },
  { id: 'h19', name: 'Osmania General',            lat: 17.3783, lng: 78.4696, type: 'hospital', specialty: 'General',        capacity: 500 },
  { id: 'h20', name: 'Gandhi Hospital',            lat: 17.4358, lng: 78.4827, type: 'hospital', specialty: 'General',        capacity: 600 },
];

// ─── 40 Ambulances ───────────────────────────────────────────────────────────
export const AMBULANCES: Ambulance[] = [
  { id: 'a01', name: 'AMB-01', lat: 17.4474, lng: 78.3764, type: 'ambulance', status: 'free', ambulanceId: 'AMB-01' },
  { id: 'a02', name: 'AMB-02', lat: 17.4488, lng: 78.3914, type: 'ambulance', status: 'busy', ambulanceId: 'AMB-02' },
  { id: 'a03', name: 'AMB-03', lat: 17.4197, lng: 78.3554, type: 'ambulance', status: 'free', ambulanceId: 'AMB-03' },
  { id: 'a04', name: 'AMB-04', lat: 17.4638, lng: 78.3638, type: 'ambulance', status: 'free', ambulanceId: 'AMB-04' },
  { id: 'a05', name: 'AMB-05', lat: 17.3978, lng: 78.3318, type: 'ambulance', status: 'busy', ambulanceId: 'AMB-05' },
  { id: 'a06', name: 'AMB-06', lat: 17.4838, lng: 78.3958, type: 'ambulance', status: 'free', ambulanceId: 'AMB-06' },
  { id: 'a07', name: 'AMB-07', lat: 17.5128, lng: 78.3848, type: 'ambulance', status: 'free', ambulanceId: 'AMB-07' },
  { id: 'a08', name: 'AMB-08', lat: 17.5428, lng: 78.4568, type: 'ambulance', status: 'busy', ambulanceId: 'AMB-08' },
  { id: 'a09', name: 'AMB-09', lat: 17.4728, lng: 78.4318, type: 'ambulance', status: 'free', ambulanceId: 'AMB-09' },
  { id: 'a10', name: 'AMB-10', lat: 17.4374, lng: 78.4474, type: 'ambulance', status: 'free', ambulanceId: 'AMB-10' },
  { id: 'a11', name: 'AMB-11', lat: 17.4434, lng: 78.4624, type: 'ambulance', status: 'busy', ambulanceId: 'AMB-11' },
  { id: 'a12', name: 'AMB-12', lat: 17.4228, lng: 78.4558, type: 'ambulance', status: 'free', ambulanceId: 'AMB-12' },
  { id: 'a13', name: 'AMB-13', lat: 17.3998, lng: 78.4618, type: 'ambulance', status: 'free', ambulanceId: 'AMB-13' },
  { id: 'a14', name: 'AMB-14', lat: 17.3928, lng: 78.4328, type: 'ambulance', status: 'busy', ambulanceId: 'AMB-14' },
  { id: 'a15', name: 'AMB-15', lat: 17.4608, lng: 78.4398, type: 'ambulance', status: 'free', ambulanceId: 'AMB-15' },
  { id: 'a16', name: 'AMB-16', lat: 17.4038, lng: 78.5578, type: 'ambulance', status: 'free', ambulanceId: 'AMB-16' },
  { id: 'a17', name: 'AMB-17', lat: 17.4248, lng: 78.5308, type: 'ambulance', status: 'busy', ambulanceId: 'AMB-17' },
  { id: 'a18', name: 'AMB-18', lat: 17.4538, lng: 78.5218, type: 'ambulance', status: 'free', ambulanceId: 'AMB-18' },
  { id: 'a19', name: 'AMB-19', lat: 17.4399, lng: 78.4983, type: 'ambulance', status: 'free', ambulanceId: 'AMB-19' },
  { id: 'a20', name: 'AMB-20', lat: 17.5028, lng: 78.4978, type: 'ambulance', status: 'busy', ambulanceId: 'AMB-20' },
  { id: 'a21', name: 'AMB-21', lat: 17.3668, lng: 78.5238, type: 'ambulance', status: 'free', ambulanceId: 'AMB-21' },
  { id: 'a22', name: 'AMB-22', lat: 17.3688, lng: 78.4978, type: 'ambulance', status: 'free', ambulanceId: 'AMB-22' },
  { id: 'a23', name: 'AMB-23', lat: 17.3598, lng: 78.4718, type: 'ambulance', status: 'busy', ambulanceId: 'AMB-23' },
  { id: 'a24', name: 'AMB-24', lat: 17.3288, lng: 78.4668, type: 'ambulance', status: 'free', ambulanceId: 'AMB-24' },
  { id: 'a25', name: 'AMB-25', lat: 17.3198, lng: 78.4148, type: 'ambulance', status: 'free', ambulanceId: 'AMB-25' },
  { id: 'a26', name: 'AMB-26', lat: 17.3818, lng: 78.4728, type: 'ambulance', status: 'busy', ambulanceId: 'AMB-26' },
  { id: 'a27', name: 'AMB-27', lat: 17.3938, lng: 78.4688, type: 'ambulance', status: 'free', ambulanceId: 'AMB-27' },
  { id: 'a28', name: 'AMB-28', lat: 17.4178, lng: 78.4918, type: 'ambulance', status: 'free', ambulanceId: 'AMB-28' },
  { id: 'a29', name: 'AMB-29', lat: 17.4028, lng: 78.4798, type: 'ambulance', status: 'busy', ambulanceId: 'AMB-29' },
  { id: 'a30', name: 'AMB-30', lat: 17.3858, lng: 78.4628, type: 'ambulance', status: 'free', ambulanceId: 'AMB-30' },
  { id: 'a31', name: 'AMB-31', lat: 17.4098, lng: 78.4188, type: 'ambulance', status: 'free', ambulanceId: 'AMB-31' },
  { id: 'a32', name: 'AMB-32', lat: 17.4308, lng: 78.4058, type: 'ambulance', status: 'busy', ambulanceId: 'AMB-32' },
  { id: 'a33', name: 'AMB-33', lat: 17.4328, lng: 78.4498, type: 'ambulance', status: 'free', ambulanceId: 'AMB-33' },
  { id: 'a34', name: 'AMB-34', lat: 17.4268, lng: 78.4278, type: 'ambulance', status: 'free', ambulanceId: 'AMB-34' },
  { id: 'a35', name: 'AMB-35', lat: 17.3428, lng: 78.5108, type: 'ambulance', status: 'busy', ambulanceId: 'AMB-35' },
  { id: 'a36', name: 'AMB-36', lat: 17.4868, lng: 78.4638, type: 'ambulance', status: 'free', ambulanceId: 'AMB-36' },
  { id: 'a37', name: 'AMB-37', lat: 17.4868, lng: 78.5298, type: 'ambulance', status: 'free', ambulanceId: 'AMB-37' },
  { id: 'a38', name: 'AMB-38', lat: 17.4738, lng: 78.5058, type: 'ambulance', status: 'busy', ambulanceId: 'AMB-38' },
  { id: 'a39', name: 'AMB-39', lat: 17.3478, lng: 78.5458, type: 'ambulance', status: 'free', ambulanceId: 'AMB-39' },
  { id: 'a40', name: 'AMB-40', lat: 17.3528, lng: 78.5648, type: 'ambulance', status: 'free', ambulanceId: 'AMB-40' },
];

// ─── Edges (road connections) ─────────────────────────────────────────────────
// Weights are approximate road distances in km.
// Junction–junction connections capture the main arterial roads of Hyderabad.
// Hospital nodes are connected to their nearest junction(s).
export const EDGES: Edge[] = [
  // === West Hyderabad / IT Corridor ===
  { source: 'j01', target: 'j02', weight: 1.7 },  // Hitech City – Madhapur
  { source: 'j01', target: 'j04', weight: 2.0 },  // Hitech City – Kondapur
  { source: 'j01', target: 'j07', weight: 2.5 },  // Hitech City – Nanakramguda
  { source: 'j02', target: 'j04', weight: 1.8 },  // Madhapur – Kondapur
  { source: 'j02', target: 'j15', weight: 2.2 },  // Madhapur – KPHB
  { source: 'j03', target: 'j07', weight: 2.0 },  // Gachibowli – Nanakramguda
  { source: 'j03', target: 'j08', weight: 1.3 },  // Gachibowli – Financial District
  { source: 'j03', target: 'j09', weight: 3.5 },  // Gachibowli – Manikonda
  { source: 'j04', target: 'j11', weight: 2.2 },  // Kondapur – Nallagandla
  { source: 'j04', target: 'j15', weight: 2.5 },  // Kondapur – KPHB
  { source: 'j05', target: 'j06', weight: 2.0 },  // Kokapet – Narsingi
  { source: 'j05', target: 'j08', weight: 3.0 },  // Kokapet – Financial District
  { source: 'j05', target: 'j12', weight: 2.8 },  // Kokapet – Tellapur
  { source: 'j06', target: 'j09', weight: 3.2 },  // Narsingi – Manikonda
  { source: 'j06', target: 'j10', weight: 2.5 },  // Narsingi – Puppalaguda
  { source: 'j07', target: 'j08', weight: 2.8 },  // Nanakramguda – Financial District
  { source: 'j07', target: 'j28', weight: 4.5 },  // Nanakramguda – Tolichowki
  { source: 'j08', target: 'j12', weight: 2.0 },  // Financial District – Tellapur
  { source: 'j09', target: 'j10', weight: 2.2 },  // Manikonda – Puppalaguda
  { source: 'j09', target: 'j27', weight: 4.0 },  // Manikonda – Mehdipatnam
  { source: 'j10', target: 'j47', weight: 5.0 },  // Puppalaguda – Attapur
  { source: 'j11', target: 'j12', weight: 2.5 },  // Nallagandla – Tellapur
  { source: 'j11', target: 'j13', weight: 4.5 },  // Nallagandla – Miyapur
  { source: 'j12', target: 'j13', weight: 5.0 },  // Tellapur – Miyapur

  // === North-West: Miyapur / Kukatpally / KPHB ===
  { source: 'j13', target: 'j14', weight: 2.5 },  // Miyapur – Kukatpally
  { source: 'j13', target: 'j16', weight: 2.8 },  // Miyapur – Bachupally
  { source: 'j14', target: 'j15', weight: 1.5 },  // Kukatpally – KPHB
  { source: 'j14', target: 'j18', weight: 3.5 },  // Kukatpally – Nizampet
  { source: 'j15', target: 'j20', weight: 2.5 },  // KPHB – Sanathnagar
  { source: 'j16', target: 'j17', weight: 3.8 },  // Bachupally – Kompally
  { source: 'j16', target: 'j18', weight: 2.5 },  // Bachupally – Nizampet
  { source: 'j17', target: 'j37', weight: 5.0 },  // Kompally – Alwal
  { source: 'j18', target: 'j19', weight: 3.0 },  // Nizampet – Balanagar
  { source: 'j19', target: 'j20', weight: 1.8 },  // Balanagar – Sanathnagar
  { source: 'j19', target: 'j30', weight: 2.0 },  // Balanagar – Erragadda
  { source: 'j20', target: 'j22', weight: 2.0 },  // Sanathnagar – SR Nagar
  { source: 'j20', target: 'j30', weight: 2.2 },  // Sanathnagar – Erragadda

  // === Central: Ameerpet / Begumpet / Somajiguda ===
  { source: 'j21', target: 'j22', weight: 1.5 },  // Ameerpet – SR Nagar
  { source: 'j21', target: 'j23', weight: 2.0 },  // Ameerpet – Begumpet
  { source: 'j21', target: 'j24', weight: 1.8 },  // Ameerpet – Somajiguda
  { source: 'j21', target: 'j64', weight: 1.5 },  // Ameerpet – Punjagutta
  { source: 'j22', target: 'j65', weight: 2.0 },  // SR Nagar – Yousufguda
  { source: 'j23', target: 'j36', weight: 2.5 },  // Begumpet – Secunderabad
  { source: 'j23', target: 'j39', weight: 2.0 },  // Begumpet – Paradise Circle
  { source: 'j24', target: 'j25', weight: 1.2 },  // Somajiguda – Khairatabad
  { source: 'j24', target: 'j63', weight: 2.5 },  // Somajiguda – Banjara Hills
  { source: 'j25', target: 'j26', weight: 2.5 },  // Khairatabad – Lakdikapul
  { source: 'j25', target: 'j53', weight: 2.0 },  // Khairatabad – Nampally
  { source: 'j26', target: 'j29', weight: 1.8 },  // Lakdikapul – Masab Tank
  { source: 'j26', target: 'j51', weight: 2.5 },  // Lakdikapul – Abids
  { source: 'j27', target: 'j28', weight: 2.5 },  // Mehdipatnam – Tolichowki
  { source: 'j27', target: 'j47', weight: 3.5 },  // Mehdipatnam – Attapur
  { source: 'j27', target: 'j66', weight: 2.5 },  // Mehdipatnam – Humayunnagar
  { source: 'j28', target: 'j61', weight: 2.0 },  // Tolichowki – Film Nagar
  { source: 'j28', target: 'j65', weight: 3.0 },  // Tolichowki – Yousufguda
  { source: 'j29', target: 'j57', weight: 2.5 },  // Masab Tank – Hyderguda
  { source: 'j30', target: 'j64', weight: 1.8 },  // Erragadda – Punjagutta

  // === East: Uppal / Nacharam / Habsiguda / Tarnaka ===
  { source: 'j31', target: 'j32', weight: 1.5 },  // Uppal – Nacharam
  { source: 'j31', target: 'j41', weight: 2.5 },  // Uppal – LB Nagar
  { source: 'j32', target: 'j33', weight: 2.0 },  // Nacharam – Habsiguda
  { source: 'j32', target: 'j34', weight: 2.5 },  // Nacharam – Tarnaka
  { source: 'j33', target: 'j34', weight: 1.8 },  // Habsiguda – Tarnaka
  { source: 'j33', target: 'j36', weight: 3.5 },  // Habsiguda – Secunderabad
  { source: 'j34', target: 'j35', weight: 3.5 },  // Tarnaka – Malkajgiri
  { source: 'j35', target: 'j38', weight: 2.5 },  // Malkajgiri – Neredmet
  { source: 'j35', target: 'j40', weight: 2.0 },  // Malkajgiri – Trimulgherry
  { source: 'j36', target: 'j39', weight: 1.5 },  // Secunderabad – Paradise Circle
  { source: 'j36', target: 'j54', weight: 2.5 },  // Secunderabad – Musheerabad
  { source: 'j37', target: 'j38', weight: 3.0 },  // Alwal – Neredmet
  { source: 'j38', target: 'j40', weight: 2.0 },  // Neredmet – Trimulgherry
  { source: 'j39', target: 'j40', weight: 2.0 },  // Paradise Circle – Trimulgherry
  { source: 'j39', target: 'j69', weight: 2.5 },  // Paradise Circle – Bowenpally
  { source: 'j40', target: 'j70', weight: 2.8 },  // Trimulgherry – Sainikpuri

  // === South: LB Nagar / Dilsukhnagar / Charminar / Falaknuma ===
  { source: 'j41', target: 'j42', weight: 2.5 },  // LB Nagar – Dilsukhnagar
  { source: 'j41', target: 'j50', weight: 2.5 },  // LB Nagar – Karmanghat
  { source: 'j41', target: 'j60', weight: 2.5 },  // LB Nagar – Vanasthalipuram
  { source: 'j42', target: 'j43', weight: 1.8 },  // Dilsukhnagar – Kothapet
  { source: 'j42', target: 'j44', weight: 2.5 },  // Dilsukhnagar – Malakpet
  { source: 'j43', target: 'j50', weight: 2.0 },  // Kothapet – Karmanghat
  { source: 'j44', target: 'j45', weight: 3.0 },  // Malakpet – Charminar
  { source: 'j44', target: 'j58', weight: 2.5 },  // Malakpet – Bahadurpura
  { source: 'j45', target: 'j46', weight: 4.0 },  // Charminar – Falaknuma
  { source: 'j45', target: 'j47', weight: 4.5 },  // Charminar – Attapur
  { source: 'j45', target: 'j57', weight: 3.5 },  // Charminar – Hyderguda
  { source: 'j45', target: 'j58', weight: 2.0 },  // Charminar – Bahadurpura
  { source: 'j46', target: 'j48', weight: 3.0 },  // Falaknuma – Rajendranagar
  { source: 'j46', target: 'j59', weight: 2.5 },  // Falaknuma – Chandrayangutta
  { source: 'j47', target: 'j48', weight: 3.5 },  // Attapur – Rajendranagar
  { source: 'j48', target: 'j49', weight: 9.0 },  // Rajendranagar – Shamshabad
  { source: 'j50', target: 'j67', weight: 2.0 },  // Karmanghat – Saroornagar
  { source: 'j59', target: 'j67', weight: 4.0 },  // Chandrayangutta – Saroornagar
  { source: 'j60', target: 'j67', weight: 3.0 },  // Vanasthalipuram – Saroornagar
  { source: 'j67', target: 'j68', weight: 2.5 },  // Saroornagar – Santoshnagar
  { source: 'j68', target: 'j44', weight: 3.0 },  // Santoshnagar – Malakpet

  // === Old City core ===
  { source: 'j51', target: 'j52', weight: 1.5 },  // Abids – Koti
  { source: 'j51', target: 'j57', weight: 1.5 },  // Abids – Hyderguda
  { source: 'j52', target: 'j55', weight: 1.0 },  // Koti – Narayanguda
  { source: 'j53', target: 'j51', weight: 1.8 },  // Nampally – Abids
  { source: 'j53', target: 'j57', weight: 2.0 },  // Nampally – Hyderguda
  { source: 'j54', target: 'j55', weight: 2.0 },  // Musheerabad – Narayanguda
  { source: 'j55', target: 'j56', weight: 1.5 },  // Narayanguda – Himayatnagar
  { source: 'j56', target: 'j52', weight: 1.8 },  // Himayatnagar – Koti
  { source: 'j57', target: 'j58', weight: 3.0 },  // Hyderguda – Bahadurpura
  { source: 'j58', target: 'j59', weight: 3.5 },  // Bahadurpura – Chandrayangutta

  // === Jubilee Hills / Banjara Hills / Punjagutta ===
  { source: 'j61', target: 'j62', weight: 2.5 },  // Film Nagar – Jubilee Hills
  { source: 'j61', target: 'j65', weight: 2.0 },  // Film Nagar – Yousufguda
  { source: 'j62', target: 'j63', weight: 2.5 },  // Jubilee Hills – Banjara Hills
  { source: 'j62', target: 'j64', weight: 2.2 },  // Jubilee Hills – Punjagutta
  { source: 'j63', target: 'j64', weight: 1.5 },  // Banjara Hills – Punjagutta
  { source: 'j63', target: 'j66', weight: 2.0 },  // Banjara Hills – Humayunnagar
  { source: 'j64', target: 'j21', weight: 1.5 },  // Punjagutta – Ameerpet
  { source: 'j65', target: 'j62', weight: 2.0 },  // Yousufguda – Jubilee Hills
  { source: 'j66', target: 'j25', weight: 2.5 },  // Humayunnagar – Khairatabad

  // === North: Bowenpally / Sainikpuri ===
  { source: 'j69', target: 'j37', weight: 3.5 },  // Bowenpally – Alwal
  { source: 'j69', target: 'j19', weight: 3.0 },  // Bowenpally – Balanagar
  { source: 'j70', target: 'j37', weight: 3.5 },  // Sainikpuri – Alwal
  { source: 'j70', target: 'j38', weight: 2.5 },  // Sainikpuri – Neredmet

  // === Hospital → nearest junction connections ===
  { source: 'h01', target: 'j21', weight: 1.5 },  // NIMS – Ameerpet
  { source: 'h01', target: 'j24', weight: 1.8 },  // NIMS – Somajiguda
  { source: 'h02', target: 'j62', weight: 1.2 },  // Apollo JH – Jubilee Hills
  { source: 'h02', target: 'j65', weight: 2.0 },  // Apollo JH – Yousufguda
  { source: 'h03', target: 'j36', weight: 0.5 },  // Yashoda Sec – Secunderabad
  { source: 'h03', target: 'j39', weight: 1.2 },  // Yashoda Sec – Paradise Circle
  { source: 'h04', target: 'j63', weight: 0.8 },  // Care BH – Banjara Hills
  { source: 'h04', target: 'j66', weight: 1.5 },  // Care BH – Humayunnagar
  { source: 'h05', target: 'j01', weight: 0.5 },  // Omega HC – Hitech City
  { source: 'h05', target: 'j04', weight: 2.5 },  // Omega HC – Kondapur
  { source: 'h06', target: 'j34', weight: 0.6 },  // Global Tarnaka – Tarnaka
  { source: 'h06', target: 'j32', weight: 1.5 },  // Global Tarnaka – Nacharam
  { source: 'h07', target: 'j03', weight: 0.6 },  // AIG – Gachibowli
  { source: 'h07', target: 'j08', weight: 1.2 },  // AIG – Financial District
  { source: 'h08', target: 'j11', weight: 0.8 },  // Citizens – Nallagandla
  { source: 'h08', target: 'j04', weight: 2.0 },  // Citizens – Kondapur
  { source: 'h09', target: 'j14', weight: 0.5 },  // Star KP – Kukatpally
  { source: 'h09', target: 'j15', weight: 1.2 },  // Star KP – KPHB
  { source: 'h10', target: 'j02', weight: 0.8 },  // MaxCure – Madhapur
  { source: 'h10', target: 'j01', weight: 1.5 },  // MaxCure – Hitech City
  { source: 'h11', target: 'j41', weight: 0.5 },  // Apollo LB – LB Nagar
  { source: 'h11', target: 'j60', weight: 2.0 },  // Apollo LB – Vanasthalipuram
  { source: 'h12', target: 'j24', weight: 0.6 },  // Yashoda Soma – Somajiguda
  { source: 'h12', target: 'j25', weight: 1.0 },  // Yashoda Soma – Khairatabad
  { source: 'h13', target: 'j03', weight: 1.5 },  // KIMS – Gachibowli
  { source: 'h13', target: 'j07', weight: 2.0 },  // KIMS – Nanakramguda
  { source: 'h14', target: 'j23', weight: 0.6 },  // Medanta – Begumpet
  { source: 'h14', target: 'j21', weight: 1.8 },  // Medanta – Ameerpet
  { source: 'h15', target: 'j61', weight: 1.2 },  // Rainbow – Film Nagar
  { source: 'h15', target: 'j62', weight: 2.0 },  // Rainbow – Jubilee Hills
  { source: 'h16', target: 'j40', weight: 0.8 },  // Sunshine – Trimulgherry
  { source: 'h16', target: 'j36', weight: 2.0 },  // Sunshine – Secunderabad
  { source: 'h17', target: 'j63', weight: 2.0 },  // LVPEI – Banjara Hills
  { source: 'h17', target: 'j66', weight: 1.5 },  // LVPEI – Humayunnagar
  { source: 'h18', target: 'j51', weight: 1.0 },  // Fernandez – Abids
  { source: 'h18', target: 'j57', weight: 1.5 },  // Fernandez – Hyderguda
  { source: 'h19', target: 'j57', weight: 1.0 },  // Osmania – Hyderguda
  { source: 'h19', target: 'j53', weight: 2.0 },  // Osmania – Nampally
  { source: 'h20', target: 'j54', weight: 1.0 },  // Gandhi – Musheerabad
  { source: 'h20', target: 'j36', weight: 3.0 },  // Gandhi – Secunderabad
];

// ─── Composite export ─────────────────────────────────────────────────────────
export const GRAPH_DATA: GraphData = {
  junctions: JUNCTIONS,
  hospitals: HOSPITALS,
  ambulances: AMBULANCES,
  edges: EDGES,
};

// ─── Helper Functions ─────────────────────────────────────────────────────────

/** Returns all nodes (junctions + hospitals) flattened into one array. */
export function getAllNodes(): Node[] {
  return [...JUNCTIONS, ...HOSPITALS];
}

/** Finds any node (junction or hospital) by its id. Returns undefined if not found. */
export function getNodeById(id: string): Node | Hospital | Ambulance | undefined {
  return (
    JUNCTIONS.find((n) => n.id === id) ??
    HOSPITALS.find((h) => h.id === id) ??
    AMBULANCES.find((a) => a.id === id)
  );
}

/** Builds an adjacency list from EDGES.
 *  adjacencyList[nodeId] = [{ neighborId, weight }, …]
 */
export function buildAdjacencyList(): Record<string, { id: string; weight: number }[]> {
  const adj: Record<string, { id: string; weight: number }[]> = {};

  const ensureEntry = (id: string) => {
    if (!adj[id]) adj[id] = [];
  };

  for (const edge of EDGES) {
    ensureEntry(edge.source);
    ensureEntry(edge.target);
    adj[edge.source].push({ id: edge.target, weight: edge.weight });
    adj[edge.target].push({ id: edge.source, weight: edge.weight }); // undirected
  }

  return adj;
}

/** Returns the direct neighbors of a node as [{ id, weight }] pairs. */
export function getNeighbors(id: string): { id: string; weight: number }[] {
  const adj = buildAdjacencyList();
  return adj[id] ?? [];
}