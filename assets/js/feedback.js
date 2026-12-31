(function () {
  const ACCESS_KEY = "13cd3c1f-638e-4c9c-96cb-beaee810e41c";

  document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("byakko-feedback-form");
    if (!form) return;

    const project = form.dataset.project || "Byakko";
    const typeInput = document.getElementById("fb-type");
    const typeButtons = form.querySelectorAll(".type-btn");
    const osSelect = document.getElementById("fb-os");
    const versionInput = document.getElementById("fb-version");
    const messageInput = document.getElementById("fb-message");
    const logsGroup = document.getElementById("fb-logs-group");
    const logsInput = document.getElementById("fb-logs");
    const logFileInput = document.getElementById("fb-log-file");
    const logFileName = document.getElementById("fb-log-file-name");
    const logClearBtn = document.getElementById("fb-log-clear");
    const contactInput = document.getElementById("fb-contact");
    const submitBtn = document.getElementById("fb-submit");
    const statusBox = document.getElementById("fb-status");

    // Read query params for deep links from apps: ?type=bug&os=android&v=0.6.3
    const params = new URLSearchParams(window.location.search);

    function setType(val) {
      if (!typeInput) return;
      typeInput.value = val;
      typeButtons.forEach((b) => {
        b.classList.toggle("active", b.dataset.typeValue === val);
      });
      if (logsGroup) {
        logsGroup.style.display = val === "bug" ? "flex" : "none";
      }
      updatePlaceholders();
    }

    function getLang() {
      return document.documentElement.getAttribute("data-active-lang") === "en" ? "en" : "ru";
    }

    function updatePlaceholders() {
      const lang = getLang();
      const type = typeInput ? typeInput.value : "bug";
      if (messageInput) {
        if (project === "Byakko Sentinel") {
          if (type === "bug") {
            messageInput.placeholder =
              lang === "en"
                ? "Describe what happened, what you expected, and how to reproduce it..."
                : "Опишите, что произошло, что ожидали увидеть и как это повторить...";
          } else {
            messageInput.placeholder =
              lang === "en"
                ? "Describe the check, feature, or improvement you would like to see..."
                : "Опишите проверку, функцию или улучшение, которое хотелось бы увидеть...";
          }
        } else {
          messageInput.placeholder =
            lang === "en"
              ? "Share your idea for a new Byakko tool, website issue, or general feedback..."
              : "Поделитесь идеей для нового проекта Byakko, проблемой на сайте или любым отзывом...";
        }
      }
      if (contactInput) {
        contactInput.placeholder =
          lang === "en"
            ? "Email or @telegram (optional)"
            : "Почта или @telegram (необязательно)";
      }
      if (logsInput) {
        logsInput.placeholder =
          lang === "en"
            ? "Or paste log text here directly (optional)..."
            : "Или вставьте текст лога сюда вручную (необязательно)...";
      }
    }

    // Read local .txt / .log file directly into the logs textarea (works on free Web3Forms)
    if (logFileInput && logsInput) {
      const MAX_LOG_CHARS = 18000;

      logFileInput.addEventListener("change", async () => {
        const file = logFileInput.files && logFileInput.files[0];
        if (!file) return;
        try {
          let text = await file.text();
          let truncatedNote = "";
          if (text.length > MAX_LOG_CHARS) {
            text =
              "...[truncated to last " +
              MAX_LOG_CHARS +
              " chars]...\n" +
              text.slice(-MAX_LOG_CHARS);
            truncatedNote = getLang() === "en" ? " (trimmed to tail)" : " (обрезано до конца лога)";
          }
          logsInput.value = text;
          const kb = Math.max(0.1, file.size / 1024).toFixed(1);
          if (logFileName) logFileName.textContent = `${file.name} (${kb} KB)${truncatedNote}`;
          if (logClearBtn) logClearBtn.style.display = "inline-block";
        } catch (_) {
          if (logFileName) {
            logFileName.textContent =
              getLang() === "en" ? "Could not read file" : "Не удалось прочитать файл";
          }
        }
      });

      if (logClearBtn) {
        logClearBtn.addEventListener("click", () => {
          logFileInput.value = "";
          logsInput.value = "";
          if (logFileName) logFileName.textContent = "";
          logClearBtn.style.display = "none";
        });
      }
    }

    typeButtons.forEach((btn) => {
      btn.addEventListener("click", () => setType(btn.dataset.typeValue));
    });

    // Apply URL params if present
    const pType = (params.get("type") || "").toLowerCase();
    if (pType === "idea" || pType === "feature" || pType === "suggestion") {
      setType("idea");
    } else if (pType === "bug") {
      setType("bug");
    }

    const pOs = (params.get("os") || "").toLowerCase();
    if (osSelect && pOs) {
      const map = {
        linux: "Linux",
        windows: "Windows",
        win: "Windows",
        android: "Android",
        androidtv: "Android TV",
        "android-tv": "Android TV",
        tv: "Android TV",
      };
      if (map[pOs]) osSelect.value = map[pOs];
    }

    const pVer = params.get("v") || params.get("version");
    if (versionInput && pVer) {
      versionInput.value = pVer.slice(0, 32);
    }

    // Re-sync placeholders when language switches
    document.querySelectorAll(".lang-btn").forEach((b) => {
      b.addEventListener("click", () => setTimeout(updatePlaceholders, 0));
    });
    updatePlaceholders();

    function showStatus(kind, ruText, enText) {
      const lang = getLang();
      statusBox.className = "form-status " + kind;
      statusBox.textContent = lang === "en" ? enText : ruText;
      statusBox.style.display = "block";
    }

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      statusBox.style.display = "none";

      const msg = (messageInput.value || "").trim();
      if (msg.length < 5) {
        showStatus(
          "error",
          "Пожалуйста, напишите хотя бы пару слов в поле сообщения.",
          "Please write a few words in the message field."
        );
        return;
      }

      const botcheck = form.querySelector('input[name="botcheck"]');
      if (botcheck && botcheck.checked) return;

      const typeVal = typeInput ? typeInput.value : "feedback";
      const typeLabel = typeVal === "bug" ? "Bug" : typeVal === "idea" ? "Idea" : "Feedback";
      const osVal = osSelect ? osSelect.value : "";
      const verVal = versionInput ? versionInput.value.trim() : "";
      const contactVal = contactInput ? contactInput.value.trim() : "";

      const subjectParts = [`[${project}]`, typeLabel];
      if (osVal) subjectParts.push(osVal);
      if (verVal) subjectParts.push(`v${verVal.replace(/^v/i, "")}`);

      const payload = {
        access_key: ACCESS_KEY,
        subject: subjectParts.join(" · "),
        from_name: `${project} Feedback`,
        project: project,
        type: typeLabel,
        message: msg,
        contact: contactVal || "Anonymous (not provided)",
        page_url: window.location.href,
      };
      if (osVal) payload.platform = osVal;
      if (verVal) payload.version = verVal;
      const logsVal = logsInput ? logsInput.value.trim() : "";
      if (typeVal === "bug" && logsVal) {
        payload.diagnostic_logs = logsVal.slice(-18000);
      }

      submitBtn.disabled = true;
      submitBtn.classList.add("btn-disabled");

      try {
        const res = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(payload),
        });
        const data = await res.json();

        if (res.ok && data.success) {
          form.reset();
          if (logFileName) logFileName.textContent = "";
          if (logClearBtn) logClearBtn.style.display = "none";
          setType(typeVal);
          if (versionInput && pVer) versionInput.value = pVer.slice(0, 32);
          showStatus(
            "success",
            "Спасибо! Ваше сообщение успешно отправлено. Мы обязательно его прочитаем.",
            "Thank you! Your feedback has been sent. We will review it carefully."
          );
        } else {
          showStatus(
            "error",
            "Не удалось отправить сообщение. Попробуйте ещё раз или напишите в GitHub Issues.",
            "Failed to send feedback. Please try again or use GitHub Issues."
          );
        }
      } catch (_) {
        showStatus(
          "error",
          "Ошибка сети при отправке. Проверьте подключение и попробуйте снова.",
          "Network error while sending. Check your connection and try again."
        );
      } finally {
        submitBtn.disabled = false;
        submitBtn.classList.remove("btn-disabled");
      }
    });
  });
})();
