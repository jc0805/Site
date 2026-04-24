"use client";

import { Stars, useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

const EARTH_TEXTURE_PATHS = {
  dayMap: "/assets/earth/earth_daymap.jpg",
  normalMap: "/assets/earth/earth_normal_map.jpg",
  specularMap: "/assets/earth/earth_specular_map.jpg",
  cloudMap: "/assets/earth/earth_clouds.png",
  regionalDetailMap: "/assets/earth/montevideo_region_detail.png",
  metroDetailMap: "/assets/maps/montevideo-final-highres.jpg",
} as const;

const EARTH_RADIUS = 2.72;
const SOUTH_CONE_LAT = -27.8;
const SOUTH_CONE_LON = -58.2;
const MONTEVIDEO_LAT = -34.9011;
const MONTEVIDEO_LON = -56.1645;
const EARTH_LONGITUDE_OFFSET = 0;
const WORLD_UP = new THREE.Vector3(0, 1, 0);

const normalScale = new THREE.Vector2(0.95, 0.95);
const specularColor = new THREE.Color("#9bc1e3");

type EarthSceneProps = {
  progress: number;
};

function latLonToVector3(lat: number, lon: number, radius: number) {
  const latRad = THREE.MathUtils.degToRad(lat);
  const lonRad = THREE.MathUtils.degToRad(lon + EARTH_LONGITUDE_OFFSET);
  const cosLat = Math.cos(latRad);

  return new THREE.Vector3(
    radius * cosLat * Math.cos(lonRad),
    radius * Math.sin(latRad),
    -radius * cosLat * Math.sin(lonRad),
  );
}

function buildSurfaceQuaternion(normal: THREE.Vector3) {
  const east = new THREE.Vector3().crossVectors(WORLD_UP, normal);
  if (east.lengthSq() < 0.0001) {
    east.set(1, 0, 0);
  } else {
    east.normalize();
  }
  const north = new THREE.Vector3().crossVectors(normal, east).normalize();
  const basisMatrix = new THREE.Matrix4().makeBasis(east, north, normal);
  return new THREE.Quaternion().setFromRotationMatrix(basisMatrix);
}

function configureTexture(texture: THREE.Texture, isColorMap = false) {
  texture.anisotropy = 16;
  if (isColorMap) {
    texture.colorSpace = THREE.SRGBColorSpace;
  }
}

function isFiniteVector(vector: THREE.Vector3) {
  return (
    Number.isFinite(vector.x) &&
    Number.isFinite(vector.y) &&
    Number.isFinite(vector.z)
  );
}

function createRadialMaskTexture(innerStop: number, outerStop: number) {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (!context) {
    const fallback = new THREE.Texture();
    fallback.needsUpdate = true;
    return fallback;
  }

  const gradient = context.createRadialGradient(
    size * 0.5,
    size * 0.5,
    size * innerStop,
    size * 0.5,
    size * 0.5,
    size * outerStop,
  );
  gradient.addColorStop(0, "rgba(255,255,255,1)");
  gradient.addColorStop(0.72, "rgba(255,255,255,0.92)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");
  context.fillStyle = gradient;
  context.fillRect(0, 0, size, size);

  const maskTexture = new THREE.CanvasTexture(canvas);
  maskTexture.needsUpdate = true;
  return maskTexture;
}

export default function EarthScene({ progress }: EarthSceneProps) {
  const earthGroupRef = useRef<THREE.Group>(null);
  const earthRef = useRef<THREE.Mesh>(null);
  const cloudRef = useRef<THREE.Mesh>(null);
  const cloudMaterialRef = useRef<THREE.MeshPhongMaterial>(null);
  const regionalDetailRef = useRef<THREE.Mesh>(null);
  const metroDetailRef = useRef<THREE.Mesh>(null);
  const regionalDetailMaterialRef = useRef<THREE.MeshBasicMaterial>(null);
  const metroDetailMaterialRef = useRef<THREE.MeshBasicMaterial>(null);
  const progressRef = useRef(progress);
  const cloudSpinRef = useRef(0);
  const cameraLookAtRef = useRef(new THREE.Vector3(0.8, -0.2, -0.9));

  const vA = useMemo(() => new THREE.Vector3(), []);
  const vB = useMemo(() => new THREE.Vector3(), []);
  const vC = useMemo(() => new THREE.Vector3(), []);
  const vD = useMemo(() => new THREE.Vector3(), []);
  const vE = useMemo(() => new THREE.Vector3(), []);
  const vF = useMemo(() => new THREE.Vector3(), []);
  const vG = useMemo(() => new THREE.Vector3(), []);
  const vH = useMemo(() => new THREE.Vector3(), []);
  const vI = useMemo(() => new THREE.Vector3(), []);
  const vJ = useMemo(() => new THREE.Vector3(), []);
  const vK = useMemo(() => new THREE.Vector3(), []);
  const vL = useMemo(() => new THREE.Vector3(), []);
  const vM = useMemo(() => new THREE.Vector3(), []);
  const vN = useMemo(() => new THREE.Vector3(), []);
  const qA = useMemo(() => new THREE.Quaternion(), []);

  const globalOffset = useMemo(() => new THREE.Vector3(-0.14, 0.12, 0.12), []);
  const regionalOffset = useMemo(() => new THREE.Vector3(0, 0, 0), []);
  const cityWideOffset = useMemo(() => new THREE.Vector3(0.006, 0.008, 0.003), []);
  const regionalMaskMap = useMemo(() => createRadialMaskTexture(0.15, 0.56), []);
  const metroMaskMap = useMemo(() => createRadialMaskTexture(0.24, 0.5), []);

  const southConeDirection = useMemo(
    () => latLonToVector3(SOUTH_CONE_LAT, SOUTH_CONE_LON, 1).normalize(),
    [],
  );
  const montevideoDirection = useMemo(
    () => latLonToVector3(MONTEVIDEO_LAT, MONTEVIDEO_LON, 1).normalize(),
    [],
  );
  const southConeSurface = useMemo(
    () =>
      latLonToVector3(SOUTH_CONE_LAT, SOUTH_CONE_LON, EARTH_RADIUS * 1.004),
    [],
  );
  const montevideoSurface = useMemo(
    () =>
      latLonToVector3(MONTEVIDEO_LAT, MONTEVIDEO_LON, EARTH_RADIUS * 1.006),
    [],
  );
  const montevideoSurfaceQuat = useMemo(
    () => buildSurfaceQuaternion(montevideoDirection),
    [montevideoDirection],
  );

  const startEarthPos = useMemo(() => new THREE.Vector3(3.65, -0.84, -0.78), []);
  const endEarthPos = useMemo(() => new THREE.Vector3(0.42, -0.02, -0.5), []);
  const startCameraPos = useMemo(() => new THREE.Vector3(-0.25, 0.1, 8.45), []);
  const startLookAt = useMemo(() => new THREE.Vector3(1.06, -0.16, -0.74), []);
  const startQuat = useMemo(
    () => new THREE.Quaternion().setFromEuler(new THREE.Euler(0.11, -0.72, 0.02)),
    [],
  );
  const endQuat = useMemo(() => {
    const desiredForward = new THREE.Vector3(0.02, -0.04, 0.998).normalize();
    return new THREE.Quaternion().setFromUnitVectors(
      montevideoDirection,
      desiredForward,
    );
  }, [montevideoDirection]);

  const {
    dayMap,
    normalMap,
    specularMap,
    cloudMap,
    regionalDetailMap,
    metroDetailMap,
  } = useTexture(EARTH_TEXTURE_PATHS);

  useEffect(() => {
    configureTexture(dayMap, true);
    configureTexture(normalMap);
    configureTexture(specularMap);
    configureTexture(cloudMap, true);
    configureTexture(regionalDetailMap, true);
    configureTexture(metroDetailMap, true);
  }, [
    cloudMap,
    dayMap,
    metroDetailMap,
    normalMap,
    regionalDetailMap,
    specularMap,
  ]);

  useEffect(() => {
    return () => {
      regionalMaskMap.dispose();
      metroMaskMap.dispose();
    };
  }, [metroMaskMap, regionalMaskMap]);

  useEffect(() => {
    progressRef.current = progress;
  }, [progress]);

  useFrame((state, delta) => {
    const earthGroup = earthGroupRef.current;
    const earth = earthRef.current;
    const cloud = cloudRef.current;
    if (!earthGroup || !earth || !cloud) {
      return;
    }

    const rawProgress = THREE.MathUtils.clamp(progressRef.current, 0, 1);
    const earthMovePhase = THREE.MathUtils.smoothstep(rawProgress, 0.02, 0.72);
    const earthOrientPhase = THREE.MathUtils.smoothstep(rawProgress, 0.03, 0.68);
    const stageGlobalPhase = THREE.MathUtils.smoothstep(rawProgress, 0.05, 0.62);
    const stageRegionalPhase = THREE.MathUtils.smoothstep(rawProgress, 0.56, 0.88);
    const stageCityPhase = THREE.MathUtils.smoothstep(rawProgress, 0.84, 0.96);
    const stageCityTightPhase = THREE.MathUtils.smoothstep(rawProgress, 0.92, 0.975);
    const regionalOverlayIn = THREE.MathUtils.smoothstep(rawProgress, 0.66, 0.92);
    const regionalOverlayOut = THREE.MathUtils.smoothstep(rawProgress, 0.93, 0.995);
    const metroOverlayPhase = THREE.MathUtils.smoothstep(rawProgress, 0.86, 0.985);

    earthGroup.position.lerpVectors(startEarthPos, endEarthPos, earthMovePhase);
    qA.copy(startQuat).slerp(endQuat, earthOrientPhase);
    earth.quaternion.slerp(qA, 1 - Math.exp(-delta * 4.8));

    const cloudSpinSpeed = THREE.MathUtils.lerp(0.065, 0.01, stageCityPhase);
    cloudSpinRef.current += delta * cloudSpinSpeed;
    cloud.quaternion.copy(earth.quaternion);
    cloud.rotateY(cloudSpinRef.current);

    earth.updateWorldMatrix(true, false);

    vA.copy(southConeSurface);
    earth.localToWorld(vA);
    vB.copy(montevideoSurface);
    earth.localToWorld(vB);

    vC.copy(southConeDirection).applyQuaternion(earth.quaternion).normalize();
    vD.copy(montevideoDirection).applyQuaternion(earth.quaternion).normalize();

    const cityRight = vE.copy(WORLD_UP).cross(vD);
    if (cityRight.lengthSq() < 0.0001) {
      cityRight.set(1, 0, 0);
    } else {
      cityRight.normalize();
    }
    const cityUp = vF.copy(vD).cross(cityRight).normalize();

    const globalCam = vG
      .copy(vA)
      .addScaledVector(vC, 3.0)
      .add(globalOffset);
    const regionalCam = vH
      .copy(vB)
      .addScaledVector(vD, 0.82)
      .addScaledVector(cityRight, 0.016)
      .addScaledVector(cityUp, -0.002)
      .add(regionalOffset);
    const cityCam = vI
      .copy(vB)
      .addScaledVector(vD, 0.42)
      .addScaledVector(cityRight, 0.022)
      .addScaledVector(cityUp, 0.012)
      .add(cityWideOffset);
    const cityTightCam = vJ
      .copy(cityCam);

    const globalLook = vK.copy(vA).addScaledVector(vC, -0.07);
    const regionalLook = vL
      .copy(vB)
      .addScaledVector(cityRight, 0.0016)
      .addScaledVector(cityUp, -0.002);
    const cityLook = vM
      .copy(vB)
      .addScaledVector(cityRight, 0.0015)
      .addScaledVector(cityUp, 0.0008);
    const cityTightLook = vN
      .copy(cityLook);

    const desiredCameraPos = vE
      .copy(startCameraPos)
      .lerp(globalCam, stageGlobalPhase)
      .lerp(regionalCam, stageRegionalPhase)
      .lerp(cityCam, stageCityPhase)
      .lerp(cityTightCam, stageCityTightPhase);
    const desiredLookAt = vF
      .copy(startLookAt)
      .lerp(globalLook, stageGlobalPhase)
      .lerp(regionalLook, stageRegionalPhase)
      .lerp(cityLook, stageCityPhase)
      .lerp(cityTightLook, stageCityTightPhase);

    const minSurfaceDistance = 0.2;
    const surfaceDistance = desiredCameraPos.distanceTo(vB);
    if (surfaceDistance < minSurfaceDistance) {
      desiredCameraPos
        .copy(vB)
        .addScaledVector(vD, minSurfaceDistance)
        .addScaledVector(cityRight, 0.008)
        .addScaledVector(cityUp, 0.004);
    }

    if (!isFiniteVector(desiredCameraPos) || !isFiniteVector(desiredLookAt)) {
      return;
    }

    const cameraLerp = 1 - Math.exp(-delta * 5.2);
    state.camera.position.lerp(desiredCameraPos, cameraLerp);
    cameraLookAtRef.current.lerp(desiredLookAt, cameraLerp);
    state.camera.lookAt(cameraLookAtRef.current);

    const perspectiveCamera = state.camera as THREE.PerspectiveCamera;
    const globalFov = THREE.MathUtils.lerp(38, 31, stageGlobalPhase);
    const regionalFov = THREE.MathUtils.lerp(globalFov, 25, stageRegionalPhase);
    const cityFov = THREE.MathUtils.lerp(regionalFov, 19.8, stageCityPhase);
    const desiredFov = cityFov;
    perspectiveCamera.fov = THREE.MathUtils.lerp(
      perspectiveCamera.fov,
      desiredFov,
      cameraLerp,
    );
    perspectiveCamera.updateProjectionMatrix();

    if (cloudMaterialRef.current) {
      cloudMaterialRef.current.opacity = THREE.MathUtils.lerp(
        0.24,
        0.1,
        stageCityPhase,
      );
    }

    if (regionalDetailMaterialRef.current) {
      const regionalOpacity =
        regionalOverlayIn * (1 - regionalOverlayOut) * 0.72;
      regionalDetailMaterialRef.current.opacity = regionalOpacity;
    }
    if (metroDetailMaterialRef.current) {
      metroDetailMaterialRef.current.opacity = metroOverlayPhase * 0.9;
    }
    if (regionalDetailRef.current) {
      const regionalScale = THREE.MathUtils.lerp(1, 1.005, regionalOverlayIn);
      regionalDetailRef.current.scale.setScalar(regionalScale);
    }
    if (metroDetailRef.current) {
      const metroScale = THREE.MathUtils.lerp(0.985, 1, metroOverlayPhase);
      metroDetailRef.current.scale.setScalar(metroScale);
    }
  });

  return (
    <>
      <color attach="background" args={["#010206"]} />

      <ambientLight intensity={0.2} />
      <hemisphereLight args={["#95c5ff", "#07090f", 0.45]} />
      <directionalLight color="#fff5dc" intensity={3.2} position={[8.4, 2.6, 5.4]} />
      <directionalLight color="#5f8dff" intensity={0.52} position={[-6.7, -1.6, -5]} />
      <directionalLight color="#6cc0ff" intensity={0.28} position={[0.8, 4.3, -4.8]} />

      <Stars
        radius={150}
        depth={72}
        count={22000}
        factor={4}
        saturation={0}
        fade
        speed={0.7}
      />

      <group ref={earthGroupRef}>
        <mesh ref={earthRef}>
          <sphereGeometry args={[EARTH_RADIUS, 160, 160]} />
          <meshPhongMaterial
            map={dayMap}
            normalMap={normalMap}
            normalScale={normalScale}
            specularMap={specularMap}
            specular={specularColor}
            shininess={34}
          />

          <mesh
            ref={regionalDetailRef}
            position={[montevideoSurface.x, montevideoSurface.y, montevideoSurface.z]}
            quaternion={montevideoSurfaceQuat}
            renderOrder={4}
          >
            <circleGeometry args={[0.72, 96]} />
            <meshBasicMaterial
              ref={regionalDetailMaterialRef}
              map={regionalDetailMap}
              alphaMap={regionalMaskMap}
              color="#cfdef1"
              transparent
              opacity={0}
              depthWrite={false}
              side={THREE.DoubleSide}
              blending={THREE.NormalBlending}
            />
          </mesh>

          <mesh
            ref={metroDetailRef}
            position={[montevideoSurface.x, montevideoSurface.y, montevideoSurface.z]}
            quaternion={montevideoSurfaceQuat}
            renderOrder={6}
          >
            <circleGeometry args={[0.34, 96]} />
            <meshBasicMaterial
              ref={metroDetailMaterialRef}
              map={metroDetailMap}
              alphaMap={metroMaskMap}
              color="#ffffff"
              transparent
              opacity={0}
              depthWrite={false}
              side={THREE.DoubleSide}
              blending={THREE.NormalBlending}
            />
          </mesh>
        </mesh>

        <mesh ref={cloudRef}>
          <sphereGeometry args={[EARTH_RADIUS * 1.019, 132, 132]} />
          <meshPhongMaterial
            ref={cloudMaterialRef}
            map={cloudMap}
            transparent
            opacity={0.24}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>

        <mesh>
          <sphereGeometry args={[EARTH_RADIUS * 1.085, 80, 80]} />
          <meshBasicMaterial
            color="#7ab6ff"
            transparent
            opacity={0.14}
            side={THREE.BackSide}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      </group>
    </>
  );
}

Object.values(EARTH_TEXTURE_PATHS).forEach((path) => {
  useTexture.preload(path);
});
