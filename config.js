// الصق إعدادات Firebase هنا للعب بين أجهزة مختلفة.
// إذا بقيت null يشتغل وضع التجربة: أكثر من تبويب بنفس المتصفح.
const FIREBASE_CONFIG = null;
/* مثال:
const FIREBASE_CONFIG = {
  apiKey: "...",
  authDomain: "xxx.firebaseapp.com",
  databaseURL: "https://xxx-default-rtdb.firebaseio.com",
  projectId: "xxx",
  appId: "..."
};
*/

const store = (() => {
  if (FIREBASE_CONFIG) {
    firebase.initializeApp(FIREBASE_CONFIG);
    const ref = (code) => firebase.database().ref("rooms/" + code);
    return {
      online: true,
      get: async (code) => (await ref(code).get()).val(),
      update: (code, changes) => ref(code).update(changes),
      watch: (code, cb) => ref(code).on("value", (s) => cb(s.val()))
    };
  }
  const read = (code) => JSON.parse(localStorage.getItem("bw_" + code) || "null");
  const listeners = [];
  addEventListener("storage", () => listeners.forEach((run) => run()));
  return {
    online: false,
    get: async (code) => read(code),
    update: async (code, changes) => {
      const room = read(code) || {};
      for (const [path, value] of Object.entries(changes)) {
        const keys = path.split("/");
        const last = keys.pop();
        const node = keys.reduce((n, k) => (n[k] = n[k] || {}), room);
        if (value === null) delete node[last];
        else node[last] = value;
      }
      localStorage.setItem("bw_" + code, JSON.stringify(room));
      listeners.forEach((run) => run());
    },
    watch: (code, cb) => {
      const run = () => cb(read(code));
      listeners.push(run);
      run();
    }
  };
})();

// هوية اللاعب (لكل تبويب هوية مستقلة)
const myId = sessionStorage.getItem("bw_id") || "p" + Math.random().toString(36).slice(2, 10);
sessionStorage.setItem("bw_id", myId);

const $ = (id) => document.getElementById(id);
const pick = (list) => list[Math.floor(Math.random() * list.length)];
