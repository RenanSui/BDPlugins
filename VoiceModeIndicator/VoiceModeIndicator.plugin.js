/**
 * @name VoiceModeIndicator
 * @author RenanSui
 * @description Shows a small PTT indicator overlay on the mute button when in Push-To-Talk mode.
 * @version 1.0.0
 */

module.exports = (_ => {
  const changeLog = {

  };

  return !window.BDFDB_Global || (!window.BDFDB_Global.loaded && !window.BDFDB_Global.started) ? class {
    constructor(meta) { for (let key in meta) this[key] = meta[key]; }
    getName() { return this.name; }
    getAuthor() { return this.author; }
    getVersion() { return this.version; }
    getDescription() { return `The Library Plugin needed for ${this.name} is missing. Open the Plugin Settings to download it. \n\n${this.description}`; }

    downloadLibrary() {
      BdApi.Net.fetch("https://mwittrien.github.io/BetterDiscordAddons/Library/0BDFDB.plugin.js").then(r => {
        if (!r || r.status != 200) throw new Error();
        else return r.text();
      }).then(b => {
        if (!b) throw new Error();
        else return require("fs").writeFile(require("path").join(BdApi.Plugins.folder, "0BDFDB.plugin.js"), b, _ => BdApi.UI.showToast("Finished downloading BDFDB Library", { type: "success" }));
      }).catch(error => {
        BdApi.UI.alert("Error", "Could not download BDFDB Library Plugin. Try again later or download it manually from GitHub: https://mwittrien.github.io/downloader/?library");
      });
    }

    load() {
      if (!window.BDFDB_Global || !Array.isArray(window.BDFDB_Global.pluginQueue)) window.BDFDB_Global = Object.assign({}, window.BDFDB_Global, { pluginQueue: [] });
      if (!window.BDFDB_Global.downloadModal) {
        window.BDFDB_Global.downloadModal = true;
        BdApi.UI.showConfirmationModal("Library Missing", `The Library Plugin needed for ${this.name} is missing. Please click "Download Now" to install it.`, {
          confirmText: "Download Now",
          cancelText: "Cancel",
          onCancel: _ => { delete window.BDFDB_Global.downloadModal; },
          onConfirm: _ => {
            delete window.BDFDB_Global.downloadModal;
            this.downloadLibrary();
          }
        });
      }
      if (!window.BDFDB_Global.pluginQueue.includes(this.name)) window.BDFDB_Global.pluginQueue.push(this.name);
    }
    start() { this.load(); }
    stop() { }
    getSettingsPanel() {
      let template = document.createElement("template");
      template.innerHTML = `<div style="color: var(--text-primary); font-size: 16px; font-weight: 300; white-space: pre; line-height: 22px;">The Library Plugin needed for ${this.name} is missing.\nPlease click <a style="font-weight: 500;">Download Now</a> to install it.</div>`;
      template.content.firstElementChild.querySelector("a").addEventListener("click", this.downloadLibrary);
      return template.content.firstElementChild;
    }
  } : (([Plugin, BDFDB]) => {
    var voiceSettings;
    const ICON_ID = "ptt-indicator";

    return class VoiceModeIndicator extends Plugin {
      addIcon() {
        const muteBtn = document.querySelector('[aria-label="Mute"], button[aria-label="Toggle Mute"]');
        if (!muteBtn || muteBtn.querySelector(`#${ICON_ID}`)) return;

        const icon = document.createElement("div");
        icon.id = ICON_ID;
        icon.style.position = "absolute";
        icon.style.bottom = "2px";
        icon.style.right = "2px";
        icon.style.width = "8px";
        icon.style.height = "8px";
        icon.style.borderRadius = "50%";
        icon.style.background = "var(--status-danger, #f04747)";
        icon.style.zIndex = "99";

        muteBtn.style.position = "relative";
        muteBtn.appendChild(icon);
      }

      removeIcon() {
        document.getElementById(ICON_ID)?.remove();
      }

      Check() {
        const curMode = voiceSettings.getMode();

        if (curMode !== this.mode) {
          if (curMode == "PUSH_TO_TALK") this.addIcon()
          else this.removeIcon();

          const muteBtn = document.querySelector('[aria-label="Mute"], button[aria-label="Toggle Mute"]');
          this.mode = curMode;
        }
      }

      onLoad() {
        voiceSettings = BDFDB.ModuleUtils.findByProperties("getEchoCancellation");

        this._observer = new MutationObserver(() => {
          if (this.mode === "PUSH_TO_TALK") this.addIcon();
        });
      }

      onStart() {
        this.mode = voiceSettings.getMode();
        this._handler = this.Check.bind(this);
        voiceSettings.addChangeListener(this._handler);

        this._observer.observe(document.body, { childList: true, subtree: true });
        if (this.mode === "PUSH_TO_TALK") this.addIcon();
      }

      onStop() {
        voiceSettings.removeChangeListener(this._handler);
        this._observer.disconnect();
        this.removeIcon();
      }
    }
  })(window.BDFDB_Global.PluginUtils.buildPlugin(changeLog));
})();
