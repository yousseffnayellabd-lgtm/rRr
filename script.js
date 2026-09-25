const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({
    canvas: document.querySelector('#bg'),
    antialias: true
});

renderer.setPixelRatio(window.devicePixelRatio);
renderer.setSize(window.innerWidth, window.innerHeight);
camera.position.setZ(35);

// العناصر التفاعلية والشاشة
const introVideo = document.getElementById('intro-video');
const introScreen = document.getElementById('intro-screen');
const mainContent = document.getElementById('main-content');
const bgMusic = document.getElementById('bg-music');
const heartElement = document.querySelector('.heart');

// دالة إخفاء فيديو الانفجار بعد انتهائه
function hideIntro() {
    introScreen.style.opacity = '0';
    setTimeout(() => {
        introScreen.style.display = 'none';
        if (mainContent) mainContent.style.opacity = '1';
        if (bgMusic) bgMusic.play().catch(() => {});
    }, 1000);
}

if (introVideo) {
    introVideo.onended = hideIntro;
}

// مؤقت احتياطي للفيديو الأول عند الفتح
setTimeout(() => {
    if (introScreen && introScreen.style.display !== 'none') {
        hideIntro();
    }
}, 6000);

// دالة إطلاق فيديو الانفجار عند الضغط على القلب
if (heartElement && introVideo && introScreen) {
    heartElement.addEventListener('click', () => {
        introScreen.style.display = 'flex';
        setTimeout(() => {
            introScreen.style.opacity = '1';
        }, 10);

        introVideo.currentTime = 0;
        introVideo.play().catch(error => {
            console.log("تعذر تشغيل الفيديو:", error);
        });
    });
}

// --- 1. قلب المجرة المضيء ---
const coreGeometry = new THREE.SphereGeometry(1.5, 32, 32);
const coreMaterial = new THREE.MeshBasicMaterial({
    color: 0xffaa33,
    transparent: true,
    opacity: 0.9
});
const galaxyCore = new THREE.Mesh(coreGeometry, coreMaterial);
scene.add(galaxyCore);

// --- 2. نجوم وأذرع المجرة ---
const starsCount = 10000;
const geometry = new THREE.BufferGeometry();
const positions = new Float32Array(starsCount * 3);
const colors = new Float32Array(starsCount * 3);

const parameters = {
    count: starsCount,
    size: 0.15,
    radius: 25,
    branches: 3,
    spin: 1,
    randomness: 0.5,
    power: 3,
    insideColor: '#ffe39a',
    outsideColor: '#3b82f6'
};

for (let i = 0; i < parameters.count; i++) {
    const i3 = i * 3;
    const radius = Math.random() * parameters.radius;
    const spinAngle = radius * parameters.spin;
    const branchAngle = ((i % parameters.branches) / parameters.branches) * Math.PI * 2;

    const randomX = Math.pow(Math.random(), parameters.power) * (Math.random() < 0.5 ? 1 : -1) * parameters.randomness * radius;
    const randomY = Math.pow(Math.random(), parameters.power) * (Math.random() < 0.5 ? 1 : -1) * parameters.randomness * radius;
    const randomZ = Math.pow(Math.random(), parameters.power) * (Math.random() < 0.5 ? 1 : -1) * parameters.randomness * radius;

    positions[i3] = Math.cos(branchAngle + spinAngle) * radius + randomX;
    positions[i3 + 1] = randomY;
    positions[i3 + 2] = Math.sin(branchAngle + spinAngle) * radius + randomZ;

    const mixedColor = new THREE.Color(parameters.insideColor);
    mixedColor.lerp(new THREE.Color(parameters.outsideColor), radius / parameters.radius);

    colors[i3] = mixedColor.r;
    colors[i3 + 1] = mixedColor.g;
    colors[i3 + 2] = mixedColor.b;
}

geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

const material = new THREE.PointsMaterial({
    size: parameters.size,
    sizeAttenuation: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexColors: true,
    transparent: true,
    opacity: 0.8
});

const galaxyField = new THREE.Points(geometry, material);
scene.add(galaxyField);

// --- 3. الكواكب ثلاثية الأبعاد ---
const textureLoader = new THREE.TextureLoader();
const planetsData = [
    { url: 'https://upload.wikimedia.org/wikipedia/commons/4/4a/Mercury_in_true_color.jpg', distance: 10, size: 0.8, speed: 0.01 },
    { url: 'https://upload.wikimedia.org/wikipedia/commons/e/e5/Venus-real_color.jpg', distance: 14, size: 1.2, speed: 0.007 },
    { url: 'https://upload.wikimedia.org/wikipedia/commons/9/97/The_Earth_seen_from_Apollo_17.jpg', distance: 18, size: 1.4, speed: 0.005 },
    { url: 'https://upload.wikimedia.org/wikipedia/commons/0/02/OSIRIS_Mars_true_color.jpg', distance: 22, size: 1.0, speed: 0.0035 },
    { url: 'https://upload.wikimedia.org/wikipedia/commons/2/2b/Jupiter_and_its_shrunken_Great_Red_Spot.jpg', distance: 28, size: 2.2, speed: 0.002 },
    { url: 'https://upload.wikimedia.org/wikipedia/commons/c/c7/Saturn_during_Equinox.jpg', distance: 34, size: 1.8, speed: 0.0015 }
];

const planetMeshes = [];

planetsData.forEach((data, index) => {
    const planetGeo = new THREE.SphereGeometry(data.size, 32, 32);
    const planetMat = new THREE.MeshStandardMaterial({
        map: textureLoader.load(data.url),
        roughness: 0.8
    });
    const planetMesh = new THREE.Mesh(planetGeo, planetMat);
    
    scene.add(planetMesh);
    planetMeshes.push({
        mesh: planetMesh,
        distance: data.distance,
        speed: data.speed,
        angle: (index / planetsData.length) * Math.PI * 2
    });
});

// الإضاءة
const ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
scene.add(ambientLight);

const pointLight = new THREE.PointLight(0xffffff, 2, 50);
pointLight.position.set(0, 0, 0);
scene.add(pointLight);

// --- 4. دالة الحركة والدوران ---
function animate() {
    requestAnimationFrame(animate);

    galaxyField.rotation.y += 0.0015;
    galaxyCore.rotation.y += 0.002;

    planetMeshes.forEach(planet => {
        planet.angle += planet.speed;
        planet.mesh.position.x = Math.cos(planet.angle) * planet.distance;
        planet.mesh.position.z = Math.sin(planet.angle) * planet.distance;
        planet.mesh.rotation.y += 0.01;
    });

    renderer.render(scene, camera);
}

animate();

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});