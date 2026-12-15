// 모바일의 기본 촬영 요청과 브라우저의 실시간 카메라는 서로 다른 경로다.
function bindCamera(form, receive) {
  const input = form.elements.camera;
  const native =
    "capture" in input &&
    (navigator.maxTouchPoints > 0 || matchMedia("(pointer: coarse)").matches);
  const alternative = form.querySelector(".liveAlternative");
  const openLive = () => liveCamera(receive);
  alternative.hidden = !native;
  alternative.onclick = openLive;
  const shoot = () => {
    if (!native) return openLive();
    try {
      input.click();
    } catch {
      openLive();
    }
  };
  form.querySelector("#takePhoto").onclick = shoot;
  return shoot;
}
function liveCamera(receive) {
  const dialog = recipeDialog("카메라", view("components/live-camera"));
  const video = dialog.querySelector("video"),
    status = dialog.querySelector("p");
  const shot = dialog.querySelector("[data-shot]"),
    flip = dialog.querySelector("[data-switch]");
  let facing = "environment",
    request = 0;
  function stop() {
    request++;
    video.srcObject?.getTracks().forEach((t) => t.stop());
    video.srcObject = null;
    shot.disabled = true;
  }
  function hide() {
    if (document.hidden) dialog.close();
  }
  dialog.addEventListener("close", () => {
    stop();
    document.removeEventListener("visibilitychange", hide);
    window.removeEventListener("pagehide", stop);
  });
  document.addEventListener("visibilitychange", hide);
  window.addEventListener("pagehide", stop);
  async function start() {
    stop();
    const ticket = request;
    flip.disabled = true;
    if (!navigator.mediaDevices?.getUserMedia) {
      status.textContent =
        "이 환경에서는 카메라를 열 수 없어요. HTTPS 또는 localhost에서 브라우저로 열어 주세요.";
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: {
          facingMode: { ideal: facing },
          width: { ideal: 1600 },
          height: { ideal: 1200 },
        },
      });
      if (ticket !== request || !dialog.open) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      video.srcObject = stream;
      await video.play();
      if (ticket !== request || !dialog.open) return;
      shot.disabled = false;
      status.textContent = "촬영하면 시음 노트에 저장돼요.";
      flip.disabled =
        (await navigator.mediaDevices.enumerateDevices()).filter(
          (d) => d.kind === "videoinput",
        ).length < 2;
    } catch (err) {
      if (ticket !== request) return;
      stop();
      status.textContent =
        err.name === "NotAllowedError"
          ? "브라우저의 카메라 권한을 허용한 뒤 다시 열어 주세요."
          : "카메라를 사용할 수 없어요. 연결 상태나 다른 앱의 카메라 사용 여부를 확인해 주세요.";
    }
  }
  flip.onclick = () => {
    facing = facing === "environment" ? "user" : "environment";
    start();
  };
  shot.onclick = () => {
    if (!video.videoWidth || !video.videoHeight) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d").drawImage(video, 0, 0);
    shot.disabled = true;
    canvas.toBlob(
      (blob) => {
        if (!dialog.open) return;
        if (!blob) {
          shot.disabled = false;
          status.textContent = "촬영하지 못했어요. 다시 시도해 주세요.";
          return;
        }
        stop();
        dialog.close();
        receive(blob);
      },
      "image/jpeg",
      0.95,
    );
  };
  start();
}
