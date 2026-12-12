/**
 * Mendora Desktop — Electron "qobiq" (shell).
 *
 * Nima qiladi:
 *  1) Ichida kichik HTTP server ochadi va tayyor statik fayllarni (app/ papkasi) tarqatadi.
 *     Nega server? Chunki Next.js fayllari "/_next/..." kabi absolyut yo'llarni ishlatadi,
 *     ular faqat http orqali to'g'ri ochiladi.
 *  2) Shu server manzilini oynada (BrowserWindow) ko'rsatadi.
 */

const { app, BrowserWindow, shell, Menu } = require("electron");
const http = require("http");
const fs = require("fs");
const path = require("path");

// Qaysi papkani ko'rsatamiz: paketlangan ilovada resources/app, dasturlashda ../out
const ROOT = app.isPackaged
  ? path.join(process.resourcesPath, "app")
  : path.join(__dirname, "..", "out");

// Fayl kengaytmalari uchun "MIME type" (brauzerga fayl turini aytadigan yorliq)
const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
  ".apk": "application/vnd.android.package-archive",
  ".pdf": "application/pdf",
};

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      let filePath = decodeURIComponent(req.url.split("?")[0]);
      // Ilovada landing (reklama) sahifasi yo'q: ildiz "/" -> /home.
      // /home da AuthGate turadi: kirmagan bo'lsa o'zi /login ga yuboradi.
      if (filePath === "/" || filePath === "/index.html") filePath = "/home/index.html";

      let full = path.join(ROOT, filePath);
      // Papka so'ralsa, ichidagi index.html ni beramiz
      if (fs.existsSync(full) && fs.statSync(full).isDirectory()) {
        full = path.join(full, "index.html");
      }
      // Topilmasa 404.html
      if (!fs.existsSync(full)) {
        const notFound = path.join(ROOT, "404.html");
        if (fs.existsSync(notFound)) {
          res.writeHead(404, { "Content-Type": MIME[".html"] });
          res.end(fs.readFileSync(notFound));
          return;
        }
        res.writeHead(404);
        res.end("Topilmadi");
        return;
      }

      res.writeHead(200, {
        "Content-Type": MIME[path.extname(full).toLowerCase()] || "application/octet-stream",
      });
      fs.createReadStream(full).pipe(res);
    });

    // 0 = bo'sh portni o'zi tanlaydi
    server.listen(0, "127.0.0.1", () => {
      resolve(`http://127.0.0.1:${server.address().port}`);
    });
  });
}

let mainWindow = null;

async function createWindow() {
  const url = await startServer();
  // Dasturchi uchun: qaysi manzil ochilganini konsolga yozamiz
  console.log("MENDORA_URL=" + url);


  mainWindow = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 380,
    minHeight: 560,
    backgroundColor: "#f8fafc",
    autoHideMenuBar: true,
    title: "Mendora",
    icon: path.join(__dirname, "build", "icon.png"),
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  Menu.setApplicationMenu(null);

  // Tashqi havolalar brauzerda ochilsin, ilova ichida emas
  mainWindow.webContents.setWindowOpenHandler(({ url: link }) => {
    shell.openExternal(link);
    return { action: "deny" };
  });

  mainWindow.loadURL(url);
  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

// Bitta nusxa ochilsin (ikkinchi marta bosilsa, eski oyna oldinga chiqadi)
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on("second-instance", () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  app.whenReady().then(createWindow);

  app.on("window-all-closed", () => {
    if (process.platform !== "darwin") app.quit();
  });

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
}
