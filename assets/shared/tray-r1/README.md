# Tray r1

- `poses.png`: 기존 Library의 tray-reach-test.png 원본(768×512 RGBA, 96×128 × 8열 × 4행).
- `arms-original.webp`: 기존 4방향 쟁반 팔 참고 원본(1813×544), 보존용. 현재 합성에서는 직접 사용하지 않는다.
- 메인 앱은 원본 시트의 좌우 반전, 측면/후면 집기 프레임과 기존 보행 하체를 합성한다. 정면 집기는 승인된 정면 프레임과 쟁반 테두리 크롭을 사용한다.
- 좌표는 src/js/bar-stage.js의 TRAY_POSES 및 TRAY_IDLE. 접점은 근사값이며 원본 시트를 변경하지 않는다.
