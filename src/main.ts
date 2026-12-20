import './style.css'
import * as THREE from 'three'

type Forme = "cube" | "sphere" | "cone" | "cylinder";
let vitesseRotation = 1; // Vitesse de rotation par défaut

const conteneur = document.getElementById('scene') as HTMLDivElement | null;
const barre = document.getElementById('barre') as HTMLDivElement | null;

if (!conteneur || !barre) {
  throw new Error('Éléments #scene ou #barre introuvables');
}


const couleurs = {
  gris: '#9ca3af',
  indigo:   '#4f46e5',
  corail:   '#d85a30',
  turquoise:     '#0e677e',
} as const;

type Couleur = keyof typeof couleurs;

const barreCouleurs = document.getElementById('barre-couleurs') as HTMLDivElement | null;

if (!barreCouleurs) {
  throw new Error('Élément #barre-couleurs introuvable');
}


//todo: faire une révision avec claude de ce code pour bien le comprendre
// Scène, caméra, rendu (alpha:true pour garder le dégradé CSS visible)
const canvas = document.getElementById("bg");
if (!canvas) throw new Error("Canvas #bg introuvable");

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 100);
camera.position.z = 5;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);

// Étoiles : 1200 points placés au hasard dans un grand cube
const COUNT = 1200;
const geo = new THREE.BufferGeometry();
const pos = new Float32Array(COUNT * 3);
for (let i = 0; i < pos.length; i++) pos[i] = (Math.random() - 0.5) * 40;
geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
const mat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.06, transparent: true, opacity: 0.9 });
const stars = new THREE.Points(geo, mat);
scene.add(stars);

// Effet de parallaxe avec la souris
let mx = 0, my = 0;
addEventListener("pointermove", e => {
  mx = (e.clientX / innerWidth - 0.5) * 2;
  my = (e.clientY / innerHeight - 0.5) * 2;
});

// Lumières
scene.add(new THREE.AmbientLight(0xffffff, 0.6));
const lumiere = new THREE.DirectionalLight(0xffffff, 0.9);
lumiere.position.set(3, 4, 5);
scene.add(lumiere);

 // 3. Les formes disponibles
    const geometries = {
      cube:   () => new THREE.BoxGeometry(1.6, 1.6, 1.6),
      sphere: () => new THREE.SphereGeometry(1, 32, 32),
      cone:   () => new THREE.ConeGeometry(1, 2, 32),
      cylinder:   () => new THREE.CylinderGeometry(0.9, 0.9, 2, 32)
    };

    // 4. Le mesh = géométrie + matière
    const matiere = new THREE.MeshStandardMaterial({ color: 0x0e677e, roughness: 0.4, metalness: 0.1 });
    const mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial> = new THREE.Mesh(
      geometries.cube(),
      matiere
    );

    // Arêtes blanches, rattachées au mesh pour qu'elles tournent avec lui
    const aretes = new THREE.LineSegments(
      new THREE.EdgesGeometry(mesh.geometry),
      new THREE.LineBasicMaterial({ color: 0xffffff })
    );
    mesh.add(aretes);
    scene.add(mesh);


     // Changer de forme : on remplace seulement la géométrie
    function changerForme(nom: Forme) : void {
      mesh.geometry.dispose();   // libère l'ancienne forme
      aretes.geometry.dispose();
      mesh.geometry = geometries[nom]();
      aretes.geometry = new THREE.EdgesGeometry(mesh.geometry);
    }


    // Boutons de formes
    barre.addEventListener('click', (e: MouseEvent) => {
      const bouton = (e.target as HTMLElement).closest('button');
      if (!bouton) return;

      barre.querySelectorAll('button').forEach((b) => b.classList.remove('actif'));
      bouton.classList.add('actif');

      changerForme(bouton.dataset.forme as Forme);
    });

    //Boutons de couleurs
    barreCouleurs.addEventListener('click', (e: MouseEvent) => {
  const bouton = (e.target as HTMLElement).closest('button');
  if (!bouton) return;

  barreCouleurs.querySelectorAll('button').forEach((b) => b.classList.remove('actif'));
  bouton.classList.add('actif');

  matiere.color.set(couleurs[bouton.dataset.couleur as Couleur]);
});

    // Rotation à la souris
let glisse = false;
let px = 0;
let py = 0;

renderer.domElement.addEventListener('pointerdown', (e: PointerEvent) => {
  glisse = true;
  px = e.clientX;
  py = e.clientY;
});
window.addEventListener('pointerup', () => { glisse = false; });
window.addEventListener('pointermove', (e: PointerEvent) => {
  if (!glisse) return;
  mesh.rotation.y += (e.clientX - px) * 0.01;
  mesh.rotation.x += (e.clientY - py) * 0.01;
  px = e.clientX;
  py = e.clientY;
});

// Boucle d'animation
const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const t = clock.getElapsedTime();
  stars.rotation.y = t * 0.02;
  stars.rotation.x = t * 0.01;
  camera.position.x += (mx * 0.6 - camera.position.x) * 0.03;
  camera.position.y += (-my * 0.6 - camera.position.y) * 0.03;
  camera.lookAt(0, 0, 0);
  mat.opacity = 0.75 + Math.sin(t * 2) * 0.15; // scintillement léger

  if (!glisse) {
        mesh.rotation.y += 0.008 * vitesseRotation;
        mesh.rotation.x += 0.004 * vitesseRotation;
      }
  renderer.render(scene, camera);
}
animate();




// Slider pour ajuster la vitesse de rotation

const slider = document.getElementById('slider') as HTMLInputElement | null;
const valeur = document.getElementById('valeur') as HTMLOutputElement | null;



if (slider && valeur) {
  const mettreAJour = (): void => {
    const min = Number(slider.min);
    const max = Number(slider.max);
    const pct = ((Number(slider.value) - min) / (max - min)) * 100;

    slider.style.setProperty('--pct', `${pct}%`);
    valeur.textContent = slider.value;

    vitesseRotation = Number(slider.value) / 50; // Ajuster la vitesse de rotation en fonction de la valeur du slider
  };

  slider.addEventListener('input', mettreAJour);
  mettreAJour();
}


// Responsive
addEventListener("resize", () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
