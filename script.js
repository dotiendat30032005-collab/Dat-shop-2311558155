// ==========================================================================
// CHÚT NGỌT QUÊ – GIAO DIỆN ĐỒNG BỘ DESKTOP & MOBILE, TÌM KIẾM CHỮ CHẠY & COD
// ==========================================================================

(function () {
  "use strict";

  const STORAGE_KEY = "chut_ngot_que_cart_v2";
  const RECENT_ORDERS_KEY = "chut_ngot_que_recent_orders_v1";

  // Cấu hình Firebase Web App (gói Spark miễn phí, lưu đơn vào "donhang" & liên hệ vào "lienhe")
  const FIREBASE_SDK_VERSION = "11.1.0";
  const FIREBASE_APP_CDN =
    "https://www.gstatic.com/firebasejs/" + FIREBASE_SDK_VERSION + "/firebase-app.js";
  const FIREBASE_FIRESTORE_CDN =
    "https://www.gstatic.com/firebasejs/" + FIREBASE_SDK_VERSION + "/firebase-firestore.js";

  const firebaseConfig = {
    apiKey: "AIzaSyCkGSZ-Cv_SKTPQqHcXHOqM5oxo0XeNZvY",
    authDomain: "dat-shop-2311558155-7b435.firebaseapp.com",
    projectId: "dat-shop-2311558155-7b435",
    storageBucket: "dat-shop-2311558155-7b435.firebasestorage.app",
    messagingSenderId: "712003368651",
    appId: "1:712003368651:web:d3e006194d5a41daf28d4e"
  };

  let firestoreContextPromise = null;
  let isSubmittingOrder = false;
  let isSubmittingContact = false;
  let isLookingUpOrder = false;

  const products = Array.isArray(window.PRODUCTS) ? window.PRODUCTS : [];
  const categories = Array.isArray(window.PRODUCT_CATEGORIES) ? window.PRODUCT_CATEGORIES : [];

  const urlInit = getInitialParamsFromURL();
  let activeCategory = urlInit.category;
  let homeActiveCategory = "all";
  let searchQuery = urlInit.query;
  let sortMode = "default";
  let cart = loadCartFromStorage();
  let toastTimer = null;
  let activeDetailProductId = null;

  function getInitialParamsFromURL() {
    let cat = "all";
    let q = "";
    try {
      const params = new URLSearchParams(window.location.search);
      const nhom = params.get("nhom");
      const tim = params.get("q");
      if (nhom && categories.some(function (c) { return c.id === nhom; })) {
        cat = nhom;
      }
      if (tim) {
        q = tim.trim();
      }
    } catch (err) {
      // Bỏ qua
    }
    return { category: cat, query: q };
  }

  function getFirestoreContext() {
    if (!firestoreContextPromise) {
      firestoreContextPromise = Promise.all([
        import(FIREBASE_APP_CDN),
        import(FIREBASE_FIRESTORE_CDN)
      ])
        .then(function (modules) {
          const firebaseAppMod = modules[0];
          const firestoreMod = modules[1];
          const app =
            firebaseAppMod.getApps().length > 0
              ? firebaseAppMod.getApp()
              : firebaseAppMod.initializeApp(firebaseConfig);
          const db = firestoreMod.getFirestore(app);
          return { db: db, firestoreMod: firestoreMod };
        })
        .catch(function (err) {
          firestoreContextPromise = null;
          throw err;
        });
    }
    return firestoreContextPromise;
  }

  // Mã băm SHA-256 một chiều cho số điện thoại để tạo khóa chỉ mục bảo mật trên Firestore
  function sha256FallbackHex(ascii) {
    function rightRotate(value, amount) {
      return (value >>> amount) | (value << (32 - amount));
    }
    const mathPow = Math.pow;
    const maxWord = mathPow(2, 32);
    let result = "";
    const words = [];
    const asciiBitLength = ascii.length * 8;
    let hash = [];
    const k = [];
    let primeCounter = 0;
    const isComposite = {};
    for (let candidate = 2; primeCounter < 64; candidate += 1) {
      if (!isComposite[candidate]) {
        for (let i = 0; i < 313; i += candidate) {
          isComposite[i] = candidate;
        }
        hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
        k[primeCounter] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
        primeCounter += 1;
      }
    }
    ascii += "\x80";
    while ((ascii.length % 64) - 56) ascii += "\x00";
    for (let i = 0; i < ascii.length; i += 1) {
      const j = ascii.charCodeAt(i);
      words[i >> 2] |= j << (((3 - i) % 4) * 8);
    }
    words[words.length] = (asciiBitLength / maxWord) | 0;
    words[words.length] = asciiBitLength;
    for (let j = 0; j < words.length; ) {
      const w = words.slice(j, (j += 16));
      const oldHash = hash.slice(0);
      for (let i = 0; i < 64; i += 1) {
        const w15 = w[i - 15];
        const w2 = w[i - 2];
        const a = hash[0];
        const e = hash[4];
        const temp1 =
          hash[7] +
          (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
          ((e & hash[5]) ^ (~e & hash[6])) +
          k[i] +
          (w[i] =
            i < 16
              ? w[i]
              : (w[i - 16] +
                  (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
                  w[i - 7] +
                  (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) |
                0);
        const temp2 =
          (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
          ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
        hash = [(temp1 + temp2) | 0].concat(hash);
        hash[4] = (hash[4] + temp1) | 0;
        hash.pop();
      }
      for (let i = 0; i < 8; i += 1) {
        hash[i] = (hash[i] + oldHash[i]) | 0;
      }
    }
    for (let i = 0; i < 8; i += 1) {
      for (let j = 3; j + 1; j -= 1) {
        const b = (hash[i] >> (j * 8)) & 255;
        result += (b < 16 ? "0" : "") + b.toString(16);
      }
    }
    return result;
  }

  async function hashPhoneForLookup(cleanPhoneDigits) {
    const rawText = "chutngotque-bt-2026:" + String(cleanPhoneDigits || "").trim();
    if (window.crypto && window.crypto.subtle && window.TextEncoder) {
      const buf = await window.crypto.subtle.digest(
        "SHA-256",
        new window.TextEncoder().encode(rawText)
      );
      return Array.from(new Uint8Array(buf))
        .map(function (b) {
          return (b < 16 ? "0" : "") + b.toString(16);
        })
        .join("");
    }
    return sha256FallbackHex(rawText);
  }

  async function saveOrderToFirestore(orderCode, orderData) {
    const timeoutPromise = new Promise(function (_, reject) {
      window.setTimeout(function () {
        reject(new Error("Quá thời gian kết nối máy chủ cơ sở dữ liệu."));
      }, 15000);
    });

    const writePromise = (async function () {
      const ctx = await getFirestoreContext();
      const fm = ctx.firestoreMod;
      const cleanPhone = String(orderData.soDienThoai || "").replace(/[\s.\-()]/g, "");
      const phoneHash = await hashPhoneForLookup(cleanPhone);

      const batch = fm.writeBatch(ctx.db);
      const orderRef = fm.doc(ctx.db, "donhang", orderCode);
      const payload = Object.assign({}, orderData, {
        ngayTao: fm.serverTimestamp()
      });
      batch.set(orderRef, payload);

      if (/^[a-f0-9]{64}$/.test(phoneHash)) {
        const phoneIdxRef = fm.doc(ctx.db, "tracuu_sdt", phoneHash, "don", orderCode);
        batch.set(phoneIdxRef, {
          maDonHang: orderCode,
          thoiGianTaoISO: orderData.thoiGianTaoISO || new Date().toISOString(),
          ngayTao: fm.serverTimestamp()
        });
      }

      await batch.commit();
      return orderCode;
    })();

    return Promise.race([writePromise, timeoutPromise]);
  }

  async function fetchOrderFromFirestore(orderCode) {
    const timeoutPromise = new Promise(function (_, reject) {
      window.setTimeout(function () {
        reject(new Error("Quá thời gian kết nối máy chủ cơ sở dữ liệu."));
      }, 15000);
    });

    const readPromise = (async function () {
      const ctx = await getFirestoreContext();
      const orderRef = ctx.firestoreMod.doc(ctx.db, "donhang", orderCode);
      const snap = await ctx.firestoreMod.getDoc(orderRef);
      if (!snap.exists()) return null;
      return snap.data();
    })();

    return Promise.race([readPromise, timeoutPromise]);
  }

  async function fetchOrdersByPhoneFromFirestore(cleanPhoneDigits) {
    const timeoutPromise = new Promise(function (_, reject) {
      window.setTimeout(function () {
        reject(new Error("Quá thời gian kết nối máy chủ cơ sở dữ liệu."));
      }, 15000);
    });

    const readPromise = (async function () {
      const ctx = await getFirestoreContext();
      const fm = ctx.firestoreMod;
      const phoneHash = await hashPhoneForLookup(cleanPhoneDigits);

      const codeSet = {};
      const idxCol = fm.collection(ctx.db, "tracuu_sdt", phoneHash, "don");
      const idxQuery = fm.query(idxCol, fm.limit(25));
      const idxSnap = await fm.getDocs(idxQuery);

      idxSnap.forEach(function (docSnap) {
        const d = docSnap.data();
        const code = d && d.maDonHang ? String(d.maDonHang).trim().toUpperCase() : docSnap.id;
        if (/^CNQ-\d{6}-[A-Z0-9]{6,8}$/.test(code)) {
          codeSet[code] = true;
        }
      });

      // Bổ sung các mã đơn lưu cục bộ trên cùng thiết bị (hỗ trợ cả đơn đặt trước khi có chỉ mục)
      loadRecentOrdersFromStorage().forEach(function (localItem) {
        const localPhone = String(localItem.soDienThoai || "").replace(/[\s.\-()]/g, "");
        const localCode = String(localItem.maDonHang || "").trim().toUpperCase();
        if (localPhone === cleanPhoneDigits && /^CNQ-\d{6}-[A-Z0-9]{6,8}$/.test(localCode)) {
          codeSet[localCode] = true;
        }
      });

      const orderCodes = Object.keys(codeSet);
      if (orderCodes.length === 0) return [];

      const docs = await Promise.all(
        orderCodes.map(function (code) {
          return fm
            .getDoc(fm.doc(ctx.db, "donhang", code))
            .then(function (snap) {
              return snap.exists() ? snap.data() : null;
            })
            .catch(function () {
              return null;
            });
        })
      );

      return docs
        .filter(function (orderData) {
          if (!orderData) return false;
          const storedPhone = String(orderData.soDienThoai || "").replace(/[\s.\-()]/g, "");
          return storedPhone === cleanPhoneDigits;
        })
        .sort(function (a, b) {
          return String(b.thoiGianTaoISO || "").localeCompare(String(a.thoiGianTaoISO || ""));
        });
    })();

    return Promise.race([readPromise, timeoutPromise]);
  }

  function loadRecentOrdersFromStorage() {
    try {
      const raw = window.localStorage.getItem(RECENT_ORDERS_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(function (item) {
        return item && typeof item.maDonHang === "string" && typeof item.soDienThoai === "string";
      });
    } catch (err) {
      return [];
    }
  }

  function saveRecentOrderToStorage(orderCode, phoneDigits) {
    try {
      const list = loadRecentOrdersFromStorage().filter(function (item) {
        return item.maDonHang !== orderCode;
      });
      list.unshift({
        maDonHang: orderCode,
        soDienThoai: phoneDigits,
        thoiGian: new Date().toISOString()
      });
      window.localStorage.setItem(RECENT_ORDERS_KEY, JSON.stringify(list.slice(0, 5)));
    } catch (err) {
      // Bỏ qua
    }
  }

  async function saveContactToFirestore(contactCode, contactData) {
    const timeoutPromise = new Promise(function (_, reject) {
      window.setTimeout(function () {
        reject(new Error("Quá thời gian kết nối máy chủ cơ sở dữ liệu."));
      }, 15000);
    });

    const writePromise = (async function () {
      const ctx = await getFirestoreContext();
      const contactRef = ctx.firestoreMod.doc(ctx.db, "lienhe", contactCode);
      const payload = Object.assign({}, contactData, {
        ngayTao: ctx.firestoreMod.serverTimestamp()
      });
      await ctx.firestoreMod.setDoc(contactRef, payload);
      return contactCode;
    })();

    return Promise.race([writePromise, timeoutPromise]);
  }

  // Định dạng tiền tệ tiếng Việt chuẩn dạng "122.000đ"
  function formatVND(amount) {
    const cleanNumber = Math.max(0, Math.round(Number(amount) || 0));
    return cleanNumber.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".") + "đ";
  }

  function findProduct(productId) {
    return products.find(function (item) {
      return item.id === productId;
    });
  }

  function loadCartFromStorage() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter(function (entry) {
          return (
            entry &&
            typeof entry.productId === "string" &&
            Number.isInteger(entry.quantity) &&
            entry.quantity > 0 &&
            Boolean(findProduct(entry.productId))
          );
        })
        .map(function (entry) {
          return { productId: entry.productId, quantity: entry.quantity };
        });
    } catch (err) {
      return [];
    }
  }

  function saveCartToStorage() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch (err) {
      // Bỏ qua
    }
  }

  // ======================== THANH TÌM KIẾM VIÊN THUỐC CHỮ CHẠY ========================
  function setupAnimatedHomeSearchBar() {
    const form = document.getElementById("home-pill-search-form");
    const input = document.getElementById("home-pill-search-input");
    const dropdown = document.getElementById("live-search-dropdown");
    if (!form || !input) return;

    const phrases = [
      "Nhập tên sản phẩm...",
      "Bạn cần tìm mứt dừa gì hôm nay?",
      "Tìm gói 200g, 500g, 1kg...",
      "Mứt dừa lá dứa, không màu, mix 2 màu..."
    ];

    let phraseIdx = 0;
    let charIdx = 0;
    let isDeleting = false;

    function tickPlaceholder() {
      if (document.activeElement === input || input.value.length > 0) {
        window.setTimeout(tickPlaceholder, 600);
        return;
      }

      const fullText = phrases[phraseIdx];
      if (!isDeleting) {
        charIdx += 1;
        input.setAttribute("placeholder", fullText.slice(0, charIdx));
        if (charIdx >= fullText.length) {
          isDeleting = true;
          window.setTimeout(tickPlaceholder, 1400);
          return;
        }
        window.setTimeout(tickPlaceholder, 62);
      } else {
        charIdx -= 1;
        input.setAttribute("placeholder", fullText.slice(0, Math.max(0, charIdx)));
        if (charIdx <= 0) {
          isDeleting = false;
          phraseIdx = (phraseIdx + 1) % phrases.length;
          window.setTimeout(tickPlaceholder, 260);
          return;
        }
        window.setTimeout(tickPlaceholder, 34);
      }
    }

    input.setAttribute("placeholder", "");
    tickPlaceholder();

    input.addEventListener("focus", function () {
      if (input.value.length === 0) {
        input.setAttribute("placeholder", "Nhập tên sản phẩm...");
      } else {
        renderLiveSearchDropdown(input.value);
      }
    });

    function renderLiveSearchDropdown(rawText) {
      if (!dropdown) return;
      const q = (rawText || "").trim().toLowerCase();
      if (!q) {
        dropdown.hidden = true;
        dropdown.innerHTML = "";
        return;
      }

      const matches = products.filter(function (p) {
        return (
          p.name.toLowerCase().indexOf(q) !== -1 ||
          p.categoryLabel.toLowerCase().indexOf(q) !== -1 ||
          (p.weightText && p.weightText.toLowerCase().indexOf(q) !== -1)
        );
      });

      dropdown.innerHTML = "";
      if (matches.length === 0) {
        const empty = document.createElement("div");
        empty.className = "live-search-empty";
        empty.textContent = 'Không tìm thấy sản phẩm khớp với "' + rawText.trim() + '".';
        dropdown.appendChild(empty);
      } else {
        matches.forEach(function (prod) {
          const row = document.createElement("div");
          row.className = "live-search-item";

          const left = document.createElement("div");
          left.className = "live-search-left";
          left.addEventListener("click", function () {
            dropdown.hidden = true;
            openProductDetailModal(prod.id);
          });

          const thumb = document.createElement("img");
          thumb.className = "live-search-thumb";
          thumb.src = prod.image;
          thumb.alt = "";

          const textWrap = document.createElement("div");
          const title = document.createElement("p");
          title.className = "live-search-title";
          title.textContent = prod.name;

          const price = document.createElement("span");
          price.className = "live-search-price";
          price.textContent = formatVND(prod.price);

          textWrap.appendChild(title);
          textWrap.appendChild(price);
          left.appendChild(thumb);
          left.appendChild(textWrap);

          const quickAddBtn = document.createElement("button");
          quickAddBtn.type = "button";
          quickAddBtn.className = "btn btn-primary btn-sm";
          quickAddBtn.textContent = "Chọn mua";
          quickAddBtn.addEventListener("click", function () {
            addToCart(prod.id);
            dropdown.hidden = true;
          });

          row.appendChild(left);
          row.appendChild(quickAddBtn);
          dropdown.appendChild(row);
        });
      }

      dropdown.hidden = false;
    }

    input.addEventListener("input", function () {
      renderLiveSearchDropdown(input.value);
    });

    document.addEventListener("click", function (e) {
      if (dropdown && !form.contains(e.target)) {
        dropdown.hidden = true;
      }
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const q = (input.value || "").trim();
      if (q) {
        window.location.href = "san-pham.html?q=" + encodeURIComponent(q);
      } else {
        window.location.href = "san-pham.html";
      }
    });
  }

  // ======================== DỰNG HÌNH ẢNH SẢN PHẨM THẬT ========================
  function createProductVisualContent(product) {
    if (product.isSplitImage && Array.isArray(product.splitImages) && product.splitImages.length >= 2) {
      const splitWrap = document.createElement("div");
      splitWrap.className = "product-split-photos";

      const leftHalf = document.createElement("div");
      leftHalf.className = "split-half";
      const leftImg = document.createElement("img");
      leftImg.src = product.splitImages[0];
      leftImg.alt = "Mứt dừa sợi mỏng không màu";
      leftImg.loading = "lazy";
      leftHalf.appendChild(leftImg);

      const rightHalf = document.createElement("div");
      rightHalf.className = "split-half";
      const rightImg = document.createElement("img");
      rightImg.src = product.splitImages[1];
      rightImg.alt = "Mứt dừa sợi mỏng màu lá dứa";
      rightImg.loading = "lazy";
      rightHalf.appendChild(rightImg);

      splitWrap.appendChild(leftHalf);
      splitWrap.appendChild(rightHalf);
      return splitWrap;
    }

    const img = document.createElement("img");
    img.className = "product-photo";
    img.src = product.image;
    img.alt = product.imageAlt || product.name;
    img.loading = "lazy";
    return img;
  }

  // ======================== DỰNG THẺ SẢN PHẨM TỐI GIẢN THỰC TẾ ========================
  function createProductCardElement(product) {
    const card = document.createElement("article");
    card.className = "product-card";
    card.dataset.productId = product.id;

    const art = document.createElement("div");
    art.className = "product-art";
    art.title = "Xem chi tiết " + product.name;
    art.addEventListener("click", function () {
      openProductDetailModal(product.id);
    });

    const weightTag = document.createElement("span");
    weightTag.className = "product-weight-tag";
    weightTag.textContent = product.weightText || product.unit;

    const visualNode = createProductVisualContent(product);

    art.appendChild(weightTag);
    art.appendChild(visualNode);

    const body = document.createElement("div");
    body.className = "product-body";

    const title = document.createElement("h3");
    title.className = "product-title";
    title.textContent = product.name;
    title.addEventListener("click", function () {
      openProductDetailModal(product.id);
    });

    const desc = document.createElement("p");
    desc.className = "product-desc";
    desc.textContent = product.description;

    const footer = document.createElement("div");
    footer.className = "product-footer";

    const price = document.createElement("span");
    price.className = "product-price";
    price.textContent = formatVND(product.price);

    const addBtn = document.createElement("button");
    addBtn.type = "button";
    addBtn.className = "btn btn-primary btn-add-cart";
    addBtn.dataset.addId = product.id;
    addBtn.textContent = "Chọn mua";
    addBtn.addEventListener("click", function () {
      addToCart(product.id);
    });

    footer.appendChild(price);
    footer.appendChild(addBtn);

    body.appendChild(title);
    body.appendChild(desc);
    body.appendChild(footer);

    card.appendChild(art);
    card.appendChild(body);
    return card;
  }

  // ======================== HIỂN THỊ TRANG CHỦ & TRANG SẢN PHẨM ========================
  function renderHomeQuickFilters() {
    const container = document.getElementById("home-category-filters");
    if (!container) return;

    container.innerHTML = "";
    categories.forEach(function (cat) {
      const count =
        cat.id === "all"
          ? products.length
          : products.filter(function (p) { return p.category === cat.id; }).length;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "filter-btn" + (cat.id === homeActiveCategory ? " is-active" : "");
      btn.setAttribute("aria-pressed", cat.id === homeActiveCategory ? "true" : "false");
      btn.textContent = cat.name + " (" + count + ")";

      btn.addEventListener("click", function () {
        homeActiveCategory = cat.id;
        renderHomeQuickFilters();
        renderFeaturedProducts();
      });

      container.appendChild(btn);
    });
  }

  function renderFeaturedProducts() {
    const featuredGrid = document.getElementById("featured-products-grid");
    if (!featuredGrid) return;

    featuredGrid.innerHTML = "";
    const list =
      homeActiveCategory === "all"
        ? products
        : products.filter(function (p) { return p.category === homeActiveCategory; });

    list.forEach(function (product) {
      featuredGrid.appendChild(createProductCardElement(product));
    });
  }

  function renderCategoryFilters() {
    const filterContainer = document.getElementById("category-filters");
    if (!filterContainer) return;

    filterContainer.innerHTML = "";

    categories.forEach(function (cat) {
      const count =
        cat.id === "all"
          ? products.length
          : products.filter(function (p) {
              return p.category === cat.id;
            }).length;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "filter-btn" + (cat.id === activeCategory ? " is-active" : "");
      btn.dataset.category = cat.id;
      btn.setAttribute("aria-pressed", cat.id === activeCategory ? "true" : "false");
      btn.textContent = cat.name + " (" + count + ")";

      btn.addEventListener("click", function () {
        activeCategory = cat.id;
        renderCategoryFilters();
        renderProductsGrid();
      });

      filterContainer.appendChild(btn);
    });
  }

  function renderProductsGrid() {
    const grid = document.getElementById("products-grid");
    if (!grid) return;

    let filtered =
      activeCategory === "all"
        ? products.slice()
        : products.filter(function (p) {
            return p.category === activeCategory;
          });

    if (searchQuery.trim() !== "") {
      const q = searchQuery.trim().toLowerCase();
      filtered = filtered.filter(function (p) {
        return (
          p.name.toLowerCase().indexOf(q) !== -1 ||
          p.description.toLowerCase().indexOf(q) !== -1 ||
          p.categoryLabel.toLowerCase().indexOf(q) !== -1 ||
          (p.weightText && p.weightText.toLowerCase().indexOf(q) !== -1)
        );
      });
    }

    if (sortMode === "price-asc") {
      filtered.sort(function (a, b) {
        return a.price - b.price;
      });
    } else if (sortMode === "price-desc") {
      filtered.sort(function (a, b) {
        return b.price - a.price;
      });
    }

    grid.innerHTML = "";

    if (filtered.length === 0) {
      const emptyBox = document.createElement("div");
      emptyBox.className = "empty-search-state";
      emptyBox.innerHTML =
        "<p><strong>Không tìm thấy sản phẩm phù hợp.</strong><br>Bạn thử tìm theo <em>200g, 500g, 1kg, không màu, lá dứa</em> hoặc <em>mix</em> nhé.</p>";
      grid.appendChild(emptyBox);
      return;
    }

    filtered.forEach(function (product) {
      grid.appendChild(createProductCardElement(product));
    });
  }

  function setupCatalogToolbarEvents() {
    const searchInput = document.getElementById("product-search-input");
    const sortSelect = document.getElementById("product-sort-select");

    if (searchInput) {
      if (searchQuery) {
        searchInput.value = searchQuery;
      }
      searchInput.addEventListener("input", function () {
        searchQuery = searchInput.value || "";
        renderProductsGrid();
      });
    }

    if (sortSelect) {
      sortSelect.addEventListener("change", function () {
        sortMode = sortSelect.value || "default";
        renderProductsGrid();
      });
    }
  }

  // ======================== MODAL CHI TIẾT SẢN PHẨM ========================
  function openProductDetailModal(productId) {
    const modal = document.getElementById("product-detail-modal");
    const product = findProduct(productId);
    if (!modal || !product) return;

    activeDetailProductId = product.id;

    const imgCol = document.getElementById("detail-img-col");
    const badgeEl = document.getElementById("detail-modal-badge");
    const titleEl = document.getElementById("detail-modal-title");
    const priceEl = document.getElementById("detail-modal-price");
    const descEl = document.getElementById("detail-modal-desc");
    const unitEl = document.getElementById("detail-modal-unit");
    const originEl = document.getElementById("detail-modal-origin");
    const storageEl = document.getElementById("detail-modal-storage");

    if (imgCol) {
      imgCol.innerHTML = "";
      imgCol.appendChild(createProductVisualContent(product));
    }
    if (badgeEl) badgeEl.textContent = product.categoryLabel;
    if (titleEl) titleEl.textContent = product.name;
    if (priceEl) priceEl.textContent = formatVND(product.price);
    if (descEl) descEl.textContent = product.description;
    if (unitEl) unitEl.textContent = product.unit;
    if (originEl) originEl.textContent = product.origin || "Ấp Bình An, Xã Châu Bình, Giồng Trôm, Bến Tre";
    if (storageEl) storageEl.textContent = product.storageTip || "Bảo quản nơi khô thoáng, mát mẻ.";

    modal.hidden = false;
  }

  function setupProductDetailModal() {
    const modal = document.getElementById("product-detail-modal");
    const closeBtn = document.getElementById("close-detail-modal");
    const addBtn = document.getElementById("detail-add-cart-btn");

    if (!modal) return;

    function closeDetail() {
      modal.hidden = true;
    }

    if (closeBtn) closeBtn.addEventListener("click", closeDetail);
    if (addBtn) {
      addBtn.addEventListener("click", function () {
        if (activeDetailProductId) {
          addToCart(activeDetailProductId);
          closeDetail();
        }
      });
    }
    modal.addEventListener("click", function (e) {
      if (e.target === modal) closeDetail();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !modal.hidden) closeDetail();
    });
  }

  // ======================== THAO TÁC GIỎ HÀNG ========================
  function addToCart(productId) {
    const product = findProduct(productId);
    if (!product) return;

    const existing = cart.find(function (item) {
      return item.productId === productId;
    });

    if (existing) {
      existing.quantity += 1;
    } else {
      cart.push({ productId: productId, quantity: 1 });
    }

    saveCartToStorage();
    renderCart();
    clearFormBannerIfCartAdded();
    showToast("Đã thêm " + product.name + " vào giỏ", true);
  }

  function updateCartQuantity(productId, delta) {
    const index = cart.findIndex(function (item) {
      return item.productId === productId;
    });
    if (index === -1) return;

    const newQty = cart[index].quantity + delta;
    if (newQty <= 0) {
      cart.splice(index, 1);
    } else {
      cart[index].quantity = newQty;
    }

    saveCartToStorage();
    renderCart();
  }

  function removeFromCart(productId) {
    cart = cart.filter(function (item) {
      return item.productId !== productId;
    });
    saveCartToStorage();
    renderCart();
  }

  function clearCart() {
    cart = [];
    saveCartToStorage();
    renderCart();
  }

  function calculateTotals() {
    let totalItems = 0;
    let subtotal = 0;

    cart.forEach(function (entry) {
      const product = findProduct(entry.productId);
      if (product) {
        totalItems += entry.quantity;
        subtotal += product.price * entry.quantity;
      }
    });

    return {
      totalItems: totalItems,
      subtotal: subtotal,
      shippingFee: 0,
      total: subtotal
    };
  }

  function renderCart() {
    const totals = calculateTotals();

    const badgeEl = document.getElementById("cart-count-badge");
    const totalItemsTextEl = document.getElementById("cart-total-items-text");
    const clearBtn = document.getElementById("clear-cart-btn");
    const listEl = document.getElementById("cart-items-list");
    const subtotalEl = document.getElementById("subtotal-amount");
    const shippingEl = document.getElementById("shipping-amount");
    const totalEl = document.getElementById("total-amount");
    const submitBtn = document.getElementById("submit-order-btn");
    const mobileBar = document.getElementById("mobile-cart-bar");
    const mobileCount = document.getElementById("mobile-cart-count");
    const mobileTotal = document.getElementById("mobile-cart-total");

    if (badgeEl) badgeEl.textContent = String(totals.totalItems);
    if (totalItemsTextEl) totalItemsTextEl.textContent = String(totals.totalItems);
    if (clearBtn) clearBtn.hidden = cart.length === 0;

    if (listEl) {
      listEl.innerHTML = "";
      if (cart.length === 0) {
        const emptyDiv = document.createElement("div");
        emptyDiv.className = "cart-empty-state";
        emptyDiv.innerHTML =
          '<p><strong>Chưa có sản phẩm nào trong giỏ.</strong><br>Mời bạn sang <a href="san-pham.html"><strong>trang Sản phẩm</strong></a> để chọn gói mứt dừa 200g, 500g hoặc 1kg.</p>';
        listEl.appendChild(emptyDiv);
      } else {
        cart.forEach(function (entry) {
          const product = findProduct(entry.productId);
          if (!product) return;

          const row = document.createElement("div");
          row.className = "cart-item";
          row.dataset.cartProductId = product.id;

          const thumb = document.createElement("div");
          thumb.className = "cart-item-thumb";

          const thumbImg = document.createElement("img");
          thumbImg.className = "cart-thumb-img";
          thumbImg.src = product.image;
          thumbImg.alt = "";
          thumb.appendChild(thumbImg);

          const info = document.createElement("div");
          info.className = "cart-item-info";

          const itemName = document.createElement("p");
          itemName.className = "cart-item-name";
          itemName.textContent = product.name;

          const meta = document.createElement("div");
          meta.className = "cart-item-meta";
          const lineSubtotal = product.price * entry.quantity;
          meta.innerHTML =
            formatVND(product.price) +
            " × " +
            entry.quantity +
            ' = <span class="cart-item-subtotal">' +
            formatVND(lineSubtotal) +
            "</span>";

          info.appendChild(itemName);
          info.appendChild(meta);

          const controls = document.createElement("div");
          controls.className = "cart-item-controls";

          const minusBtn = document.createElement("button");
          minusBtn.type = "button";
          minusBtn.className = "qty-btn";
          minusBtn.dataset.action = "decrease";
          minusBtn.setAttribute("aria-label", "Giảm số lượng " + product.name);
          minusBtn.textContent = "−";
          minusBtn.addEventListener("click", function () {
            updateCartQuantity(product.id, -1);
          });

          const qtySpan = document.createElement("span");
          qtySpan.className = "qty-value";
          qtySpan.textContent = String(entry.quantity);

          const plusBtn = document.createElement("button");
          plusBtn.type = "button";
          plusBtn.className = "qty-btn";
          plusBtn.dataset.action = "increase";
          plusBtn.setAttribute("aria-label", "Tăng số lượng " + product.name);
          plusBtn.textContent = "+";
          plusBtn.addEventListener("click", function () {
            updateCartQuantity(product.id, 1);
          });

          const removeBtn = document.createElement("button");
          removeBtn.type = "button";
          removeBtn.className = "remove-item-btn";
          removeBtn.dataset.action = "remove";
          removeBtn.setAttribute("aria-label", "Xóa " + product.name + " khỏi giỏ hàng");
          removeBtn.title = "Xóa món này";
          removeBtn.textContent = "✕";
          removeBtn.addEventListener("click", function () {
            removeFromCart(product.id);
          });

          controls.appendChild(minusBtn);
          controls.appendChild(qtySpan);
          controls.appendChild(plusBtn);
          controls.appendChild(removeBtn);

          row.appendChild(thumb);
          row.appendChild(info);
          row.appendChild(controls);
          listEl.appendChild(row);
        });
      }
    }

    if (subtotalEl) subtotalEl.textContent = formatVND(totals.subtotal);
    if (shippingEl) shippingEl.textContent = "Miễn phí trong tỉnh Bến Tre";
    if (totalEl) totalEl.textContent = formatVND(totals.total);

    if (submitBtn && !isSubmittingOrder) {
      if (totals.totalItems === 0) {
        submitBtn.disabled = true;
        submitBtn.setAttribute("aria-disabled", "true");
        submitBtn.textContent = "Chưa có sản phẩm để đặt hàng";
      } else {
        submitBtn.disabled = false;
        submitBtn.removeAttribute("aria-disabled");
        submitBtn.innerHTML =
          'Đặt hàng COD (<span id="btn-total-amount">' +
          formatVND(totals.total) +
          "</span>)";
      }
    }

    if (mobileBar && mobileCount && mobileTotal) {
      if (totals.totalItems > 0) {
        mobileBar.hidden = false;
        mobileCount.textContent = "Giỏ hàng (" + totals.totalItems + " gói)";
        mobileTotal.textContent = formatVND(totals.total);
      } else {
        mobileBar.hidden = true;
      }
    }
  }

  // ======================== KIỂM TRA HỢP LỆ & ĐẶT HÀNG COD ========================
  function isValidVietnamPhone(rawPhone) {
    const digits = rawPhone.replace(/[\s.\-()]/g, "");
    return /^(0[35789]\d{8}|02\d{8,9})$/.test(digits);
  }

  function setFieldError(inputEl, errorEl, message) {
    if (message) {
      if (inputEl) {
        inputEl.classList.add("is-invalid");
        inputEl.setAttribute("aria-invalid", "true");
      }
      if (errorEl) {
        errorEl.textContent = message;
        errorEl.hidden = false;
      }
    } else {
      if (inputEl) {
        inputEl.classList.remove("is-invalid");
        inputEl.removeAttribute("aria-invalid");
      }
      if (errorEl) {
        errorEl.textContent = "";
        errorEl.hidden = true;
      }
    }
  }

  function clearFormBannerIfCartAdded() {
    const banner = document.getElementById("form-error-banner");
    if (banner && !banner.hidden && cart.length > 0 && banner.dataset.reason === "empty-cart") {
      banner.hidden = true;
      banner.textContent = "";
    }
  }

  function generateOrderCode() {
    const now = new Date();
    const yy = String(now.getFullYear()).slice(-2);
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const dd = String(now.getDate()).padStart(2, "0");
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let codePart = "";
    for (let i = 0; i < 6; i += 1) {
      codePart += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return "CNQ-" + yy + mm + dd + "-" + codePart;
  }

  function buildOrderItemsSnapshot() {
    const items = [];
    cart.forEach(function (entry) {
      const product = findProduct(entry.productId);
      if (!product) return;
      items.push({
        id: product.id,
        tenSanPham: product.name,
        quyCachGoi: product.weightText || product.unit,
        donGia: product.price,
        soLuong: entry.quantity,
        thanhTien: product.price * entry.quantity
      });
    });
    return items;
  }

  function translateFirestoreError(err) {
    const code = err && err.code ? String(err.code) : "";
    if (code === "permission-denied") {
      return "Hệ thống từ chối quyền ghi đơn hàng (permission-denied). Vui lòng báo cửa hàng kiểm tra lại cấu hình bảo mật.";
    }
    if (code === "unavailable" || code === "deadline-exceeded") {
      return "Không thể kết nối đến máy chủ lưu đơn hàng. Vui lòng kiểm tra kết nối mạng và thử lại.";
    }
    return "Không thể gửi đơn hàng lên hệ thống. Vui lòng kiểm tra kết nối mạng và thử lại sau ít phút.";
  }

  function setupCheckoutForm() {
    const form = document.getElementById("checkout-form");
    const nameInput = document.getElementById("customer-name");
    const phoneInput = document.getElementById("customer-phone");
    const addressInput = document.getElementById("customer-address");
    const noteInput = document.getElementById("customer-note");
    const consentInput = document.getElementById("consent-checkbox");
    const submitBtn = document.getElementById("submit-order-btn");

    const nameErr = document.getElementById("error-customer-name");
    const phoneErr = document.getElementById("error-customer-phone");
    const addressErr = document.getElementById("error-customer-address");
    const consentErr = document.getElementById("error-consent");
    const errorBanner = document.getElementById("form-error-banner");

    const clearCartBtn = document.getElementById("clear-cart-btn");
    if (clearCartBtn) {
      clearCartBtn.addEventListener("click", function () {
        clearCart();
        showToast("Đã xóa toàn bộ giỏ hàng", false);
      });
    }

    if (!form) return;

    getFirestoreContext().catch(function () {});

    if (nameInput) {
      nameInput.addEventListener("input", function () {
        if (nameInput.value.trim().length > 0) setFieldError(nameInput, nameErr, "");
      });
    }
    if (phoneInput) {
      phoneInput.addEventListener("input", function () {
        if (isValidVietnamPhone(phoneInput.value.trim())) setFieldError(phoneInput, phoneErr, "");
      });
    }
    if (addressInput) {
      addressInput.addEventListener("input", function () {
        if (addressInput.value.trim().length >= 5) setFieldError(addressInput, addressErr, "");
      });
    }
    if (consentInput) {
      consentInput.addEventListener("change", function () {
        if (consentInput.checked) setFieldError(consentInput, consentErr, "");
      });
    }

    form.addEventListener("submit", async function (event) {
      event.preventDefault();
      if (isSubmittingOrder) return;

      const totals = calculateTotals();
      if (totals.totalItems === 0) {
        if (errorBanner) {
          errorBanner.dataset.reason = "empty-cart";
          errorBanner.textContent =
            "Giỏ hàng đang trống. Vui lòng chọn ít nhất 1 gói mứt dừa trước khi đặt hàng.";
          errorBanner.hidden = false;
        }
        return;
      }

      const nameVal = nameInput ? nameInput.value.trim() : "";
      const phoneVal = phoneInput ? phoneInput.value.trim() : "";
      const addressVal = addressInput ? addressInput.value.trim() : "";
      const noteVal = noteInput ? noteInput.value.trim() : "";
      const consentChecked = consentInput ? consentInput.checked : false;

      let firstInvalidEl = null;
      let errorCount = 0;

      if (!nameVal) {
        setFieldError(nameInput, nameErr, "Vui lòng nhập họ và tên người nhận hàng.");
        firstInvalidEl = firstInvalidEl || nameInput;
        errorCount += 1;
      } else {
        setFieldError(nameInput, nameErr, "");
      }

      if (!phoneVal) {
        setFieldError(phoneInput, phoneErr, "Vui lòng nhập số điện thoại liên hệ.");
        firstInvalidEl = firstInvalidEl || phoneInput;
        errorCount += 1;
      } else if (!isValidVietnamPhone(phoneVal)) {
        setFieldError(
          phoneInput,
          phoneErr,
          "Số điện thoại không hợp lệ. Vui lòng nhập đúng 10 chữ số (ví dụ: 0912345678)."
        );
        firstInvalidEl = firstInvalidEl || phoneInput;
        errorCount += 1;
      } else {
        setFieldError(phoneInput, phoneErr, "");
      }

      if (!addressVal) {
        setFieldError(addressInput, addressErr, "Vui lòng nhập địa chỉ giao hàng chi tiết.");
        firstInvalidEl = firstInvalidEl || addressInput;
        errorCount += 1;
      } else if (addressVal.length < 5) {
        setFieldError(
          addressInput,
          addressErr,
          "Địa chỉ quá ngắn. Vui lòng ghi rõ số nhà, đường, phường/xã, quận/huyện, tỉnh/thành."
        );
        firstInvalidEl = firstInvalidEl || addressInput;
        errorCount += 1;
      } else {
        setFieldError(addressInput, addressErr, "");
      }

      if (!consentChecked) {
        setFieldError(
          consentInput,
          consentErr,
          "Vui lòng đánh dấu đồng ý cho cửa hàng dùng thông tin này để giao hàng."
        );
        firstInvalidEl = firstInvalidEl || consentInput;
        errorCount += 1;
      } else {
        setFieldError(consentInput, consentErr, "");
      }

      if (errorCount > 0) {
        if (errorBanner) {
          errorBanner.dataset.reason = "validation";
          errorBanner.textContent =
            "Chưa thể đặt hàng: Vui lòng kiểm tra lại " +
            errorCount +
            " mục thông tin bên dưới.";
          errorBanner.hidden = false;
        }
        if (firstInvalidEl && typeof firstInvalidEl.focus === "function") {
          firstInvalidEl.focus();
        }
        return;
      }

      if (errorBanner) {
        errorBanner.hidden = true;
        errorBanner.textContent = "";
      }

      const orderCode = generateOrderCode();
      const cleanPhoneDigits = phoneVal.replace(/[\s.\-()]/g, "");
      const finalTotal = formatVND(totals.total);
      const orderPayload = {
        cuaHang: "Chút Ngọt Quê",
        maDonHang: orderCode,
        hoTen: nameVal,
        soDienThoai: cleanPhoneDigits,
        diaChi: addressVal,
        ghiChu: noteVal,
        phuongThucThanhToan: "COD",
        chinhSachVanChuyen: "Miễn phí vận chuyển trong tỉnh Bến Tre (ngoài tỉnh báo cước thực tế khi xác nhận)",
        dongYSuDungThongTin: true,
        danhSachMon: buildOrderItemsSnapshot(),
        tongSoLuong: totals.totalItems,
        tamTinh: totals.subtotal,
        phiGiaoHang: 0,
        tongThanhToan: totals.total,
        trangThai: "cho xac nhan",
        thoiGianTaoISO: new Date().toISOString()
      };

      isSubmittingOrder = true;
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.setAttribute("aria-disabled", "true");
        submitBtn.textContent = "Đang gửi đơn hàng...";
      }

      try {
        await saveOrderToFirestore(orderCode, orderPayload);
        saveRecentOrderToStorage(orderCode, cleanPhoneDigits);
        isSubmittingOrder = false;
        clearCart();
        form.reset();
        openSuccessModal(orderCode, nameVal, cleanPhoneDigits, finalTotal);
      } catch (err) {
        isSubmittingOrder = false;
        renderCart();
        if (errorBanner) {
          errorBanner.dataset.reason = "firestore-error";
          errorBanner.textContent = translateFirestoreError(err);
          errorBanner.hidden = false;
          errorBanner.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }
    });
  }

  // ======================== BIỂU MẪU TRANG LIÊN HỆ (LƯU THẬT LÊN FIRESTORE) ========================
  const CONTACT_TOPIC_LABELS = {
    "tu-van": "Tư vấn mua lẻ (200g / 500g / 1kg)",
    "dat-si": "Hỏi giá sỉ / Đặt số lượng lớn",
    "don-hang": "Kiểm tra đơn hàng đã đặt",
    "khac": "Nội dung khác"
  };

  function generateContactCode() {
    const now = new Date();
    const yy = String(now.getFullYear()).slice(-2);
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const dd = String(now.getDate()).padStart(2, "0");
    const rand = Math.floor(100000 + Math.random() * 900000);
    return "LH-" + yy + mm + dd + "-" + rand;
  }

  function translateContactFirestoreError(err) {
    const code = err && err.code ? String(err.code) : "";
    if (code === "permission-denied") {
      return "Hệ thống từ chối quyền ghi tin nhắn (permission-denied). Nội dung bạn nhập vẫn được giữ nguyên bên dưới.";
    }
    if (code === "unavailable" || code === "deadline-exceeded") {
      return "Không thể kết nối đến máy chủ lưu tin nhắn. Nội dung bạn nhập vẫn được giữ nguyên, vui lòng kiểm tra mạng và bấm gửi lại.";
    }
    return "Chưa thể lưu tin nhắn lên hệ thống do gián đoạn kết nối. Nội dung bạn nhập vẫn được giữ nguyên bên dưới.";
  }

  function setupContactForm() {
    const contactForm = document.getElementById("contact-form");
    if (!contactForm) return;

    const nameInput = document.getElementById("contact-name");
    const phoneInput = document.getElementById("contact-phone");
    const topicSelect = document.getElementById("contact-topic");
    const orderCodeGroup = document.getElementById("contact-order-code-group");
    const orderCodeInput = document.getElementById("contact-order-code");
    const msgInput = document.getElementById("contact-message");
    const submitBtn =
      document.getElementById("submit-contact-btn") ||
      contactForm.querySelector('button[type="submit"]');

    const nameErr = document.getElementById("error-contact-name");
    const phoneErr = document.getElementById("error-contact-phone");
    const msgErr = document.getElementById("error-contact-message");

    const successBanner = document.getElementById("contact-success-banner");
    const errorBanner = document.getElementById("contact-error-banner");

    // Khởi tạo sẵn kết nối Firestore để bấm gửi phản hồi nhanh
    getFirestoreContext().catch(function () {});

    function syncTopicUI() {
      const topicVal = topicSelect ? topicSelect.value : "tu-van";
      const isOrderLookup = topicVal === "don-hang";
      if (orderCodeGroup) {
        orderCodeGroup.hidden = !isOrderLookup;
      }
      if (msgInput) {
        msgInput.placeholder = isOrderLookup
          ? "Nhập thông tin cần kiểm tra (thời gian đặt, gói mứt đã mua hoặc yêu cầu hỗ trợ đơn hàng)..."
          : "Ghi số lượng cần mua, tỉnh/thành nhận hàng hoặc câu hỏi của bạn...";
      }
    }

    try {
      const params = new URLSearchParams(window.location.search);
      const nhucau = params.get("nhucau");
      const madon = params.get("madon");
      if (topicSelect && nhucau && Object.prototype.hasOwnProperty.call(CONTACT_TOPIC_LABELS, nhucau)) {
        topicSelect.value = nhucau;
      }
      if (orderCodeInput && madon) {
        orderCodeInput.value = madon.trim();
      }
    } catch (err) {
      // Bỏ qua
    }

    syncTopicUI();

    if (topicSelect) {
      topicSelect.addEventListener("change", syncTopicUI);
    }

    if (nameInput) {
      nameInput.addEventListener("input", function () {
        if (nameInput.value.trim().length > 0 && nameInput.value.trim().length <= 150) {
          setFieldError(nameInput, nameErr, "");
        }
      });
    }
    if (phoneInput) {
      phoneInput.addEventListener("input", function () {
        if (isValidVietnamPhone(phoneInput.value.trim())) setFieldError(phoneInput, phoneErr, "");
      });
    }
    if (msgInput) {
      msgInput.addEventListener("input", function () {
        const len = msgInput.value.trim().length;
        if (len >= 5 && len <= 3000) setFieldError(msgInput, msgErr, "");
      });
    }

    contactForm.addEventListener("submit", async function (e) {
      e.preventDefault();
      if (isSubmittingContact) return;

      const nameVal = nameInput ? nameInput.value.trim() : "";
      const phoneVal = phoneInput ? phoneInput.value.trim() : "";
      const cleanPhoneDigits = phoneVal.replace(/[\s.\-()]/g, "");
      const topicVal =
        topicSelect && Object.prototype.hasOwnProperty.call(CONTACT_TOPIC_LABELS, topicSelect.value)
          ? topicSelect.value
          : "tu-van";
      const topicLabel = CONTACT_TOPIC_LABELS[topicVal];
      const orderCodeVal =
        topicVal === "don-hang" && orderCodeInput ? orderCodeInput.value.trim().slice(0, 50) : "";
      const msgVal = msgInput ? msgInput.value.trim() : "";

      let errorCount = 0;
      let firstInvalid = null;

      if (!nameVal) {
        setFieldError(nameInput, nameErr, "Vui lòng nhập họ và tên của bạn.");
        firstInvalid = firstInvalid || nameInput;
        errorCount += 1;
      } else if (nameVal.length > 150) {
        setFieldError(nameInput, nameErr, "Họ và tên tối đa 150 ký tự.");
        firstInvalid = firstInvalid || nameInput;
        errorCount += 1;
      } else {
        setFieldError(nameInput, nameErr, "");
      }

      if (!phoneVal) {
        setFieldError(phoneInput, phoneErr, "Vui lòng nhập số điện thoại liên hệ.");
        firstInvalid = firstInvalid || phoneInput;
        errorCount += 1;
      } else if (!isValidVietnamPhone(phoneVal)) {
        setFieldError(phoneInput, phoneErr, "Số điện thoại không hợp lệ (cần đúng 10 chữ số).");
        firstInvalid = firstInvalid || phoneInput;
        errorCount += 1;
      } else {
        setFieldError(phoneInput, phoneErr, "");
      }

      if (!msgVal || msgVal.length < 5) {
        setFieldError(msgInput, msgErr, "Vui lòng nhập nội dung cần trao đổi (ít nhất 5 ký tự).");
        firstInvalid = firstInvalid || msgInput;
        errorCount += 1;
      } else if (msgVal.length > 3000) {
        setFieldError(msgInput, msgErr, "Lời nhắn tối đa 3.000 ký tự.");
        firstInvalid = firstInvalid || msgInput;
        errorCount += 1;
      } else {
        setFieldError(msgInput, msgErr, "");
      }

      if (errorCount > 0) {
        if (successBanner) successBanner.hidden = true;
        if (errorBanner) {
          errorBanner.textContent = "Vui lòng kiểm tra lại các mục thông tin bên dưới.";
          errorBanner.hidden = false;
        }
        if (firstInvalid && typeof firstInvalid.focus === "function") firstInvalid.focus();
        return;
      }

      if (errorBanner) {
        errorBanner.hidden = true;
        errorBanner.textContent = "";
      }
      if (successBanner) {
        successBanner.hidden = true;
        successBanner.textContent = "";
      }

      const contactCode = generateContactCode();
      const contactPayload = {
        cuaHang: "Chút Ngọt Quê",
        maLienHe: contactCode,
        hoTen: nameVal,
        soDienThoai: cleanPhoneDigits,
        nhuCau: topicVal,
        tenNhuCau: topicLabel,
        maDonHangLienQuan: orderCodeVal,
        noiDung: msgVal,
        trangThai: "chua xu ly",
        thoiGianTaoISO: new Date().toISOString()
      };

      isSubmittingContact = true;
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Đang gửi tin nhắn...";
      }

      try {
        await saveContactToFirestore(contactCode, contactPayload);
        isSubmittingContact = false;
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = "Gửi tin nhắn";
        }

        contactForm.reset();
        syncTopicUI();

        if (successBanner) {
          successBanner.innerHTML = "";

          const titleSpan = document.createElement("span");
          titleSpan.className = "contact-success-title";
          titleSpan.textContent = "Đã gửi và lưu tin nhắn thành công!";

          const bodySpan = document.createElement("span");
          bodySpan.appendChild(document.createTextNode("Mã tiếp nhận: "));
          const codeBadge = document.createElement("span");
          codeBadge.className = "contact-code-badge";
          codeBadge.textContent = contactCode;
          bodySpan.appendChild(codeBadge);

          const detailNote =
            " — Chút Ngọt Quê đã ghi nhận yêu cầu \"" +
            topicLabel +
            "\"" +
            (orderCodeVal ? " (Mã đơn: " + orderCodeVal + ")" : "") +
            " của " +
            nameVal +
            " và sẽ liên hệ lại qua số " +
            cleanPhoneDigits +
            " trong giờ làm việc gần nhất.";
          bodySpan.appendChild(document.createTextNode(detailNote));

          const actionDiv = document.createElement("div");
          actionDiv.className = "contact-success-actions";
          const zaloLink = document.createElement("a");
          zaloLink.href = "https://zalo.me/0399154451";
          zaloLink.target = "_blank";
          zaloLink.rel = "noopener noreferrer";
          zaloLink.textContent = "Cần gấp? Nhắn Zalo 0399 154 451 ↗";
          actionDiv.appendChild(zaloLink);

          successBanner.appendChild(titleSpan);
          successBanner.appendChild(bodySpan);
          successBanner.appendChild(actionDiv);
          successBanner.hidden = false;
          successBanner.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
      } catch (err) {
        isSubmittingContact = false;
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = "Gửi tin nhắn";
        }

        if (errorBanner) {
          errorBanner.innerHTML = "";
          const errText = document.createElement("span");
          errText.textContent = translateContactFirestoreError(err) + " Bạn có thể bấm gửi lại hoặc ";
          const zaloFallback = document.createElement("a");
          zaloFallback.href = "https://zalo.me/0399154451";
          zaloFallback.target = "_blank";
          zaloFallback.rel = "noopener noreferrer";
          zaloFallback.textContent = "nhắn trực tiếp Zalo 0399 154 451 ↗";
          errorBanner.appendChild(errText);
          errorBanner.appendChild(zaloFallback);
          errorBanner.appendChild(document.createTextNode("."));
          errorBanner.hidden = false;
          errorBanner.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }
    });
  }

  // ======================== TOAST & MODAL ĐẶT HÀNG ========================
  function showToast(message, showCartLink) {
    const toast = document.getElementById("toast-notification");
    if (!toast) return;

    toast.innerHTML = "";
    const span = document.createElement("span");
    span.textContent = message;
    toast.appendChild(span);

    if (showCartLink && document.body.dataset.page !== "cart") {
      const link = document.createElement("a");
      link.href = "gio-hang.html";
      link.textContent = "Xem giỏ →";
      toast.appendChild(link);
    }

    toast.hidden = false;

    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.hidden = true;
    }, 3000);
  }

  function openSuccessModal(orderCode, receiverName, receiverPhone, formattedTotal) {
    const modal = document.getElementById("order-success-modal");
    const codeEl = document.getElementById("modal-order-code");
    const receiverEl = document.getElementById("modal-order-receiver");
    const totalEl = document.getElementById("modal-order-total");
    const thankEl = document.getElementById("modal-thankyou-text");
    const trackLinkEl = document.getElementById("modal-track-order-link");

    if (codeEl) codeEl.textContent = orderCode;
    if (receiverEl) receiverEl.textContent = receiverName + " (" + receiverPhone + ")";
    if (totalEl) totalEl.textContent = formattedTotal;
    if (thankEl) {
      thankEl.textContent =
        "Cảm ơn " +
        receiverName +
        " đã đặt mua mứt dừa tại Chút Ngọt Quê. Đơn hàng COD của bạn đã được lưu vào hệ thống.";
    }
    if (trackLinkEl) {
      trackLinkEl.href = "tra-cuu.html?sdt=" + encodeURIComponent(receiverPhone);
    }

    if (modal) {
      modal.hidden = false;
      if (trackLinkEl) trackLinkEl.focus();
    }
  }

  // ======================== TRANG TỰ TRA CỨU TRẠNG THÁI ĐƠN HÀNG ========================
  const ORDER_STATUS_META = {
    "cho xac nhan": {
      label: "Chờ xác nhận",
      badgeClass: "status-badge-pending",
      stepIndex: 1
    },
    "da xac nhan": {
      label: "Đã xác nhận & đóng gói",
      badgeClass: "status-badge-confirmed",
      stepIndex: 2
    },
    "dang dong goi": {
      label: "Đang đóng gói mứt",
      badgeClass: "status-badge-confirmed",
      stepIndex: 2
    },
    "dang giao": {
      label: "Đang giao hàng",
      badgeClass: "status-badge-shipping",
      stepIndex: 3
    },
    "da giao": {
      label: "Giao hàng thành công",
      badgeClass: "status-badge-done",
      stepIndex: 4
    },
    "hoan tat": {
      label: "Giao hàng thành công",
      badgeClass: "status-badge-done",
      stepIndex: 4
    },
    "da huy": {
      label: "Đơn hàng đã hủy",
      badgeClass: "status-badge-cancelled",
      stepIndex: 0
    },
    huy: {
      label: "Đơn hàng đã hủy",
      badgeClass: "status-badge-cancelled",
      stepIndex: 0
    }
  };

  function normalizeOrderStatusKey(raw) {
    if (!raw) return "cho xac nhan";
    return String(raw)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[đĐ]/g, "d")
      .toLowerCase()
      .replace(/[_\-]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function formatVietnameseDateTime(isoStr) {
    if (!isoStr) return "—";
    const d = new Date(isoStr);
    if (Number.isNaN(d.getTime())) return "—";
    const pad = function (n) {
      return String(n).padStart(2, "0");
    };
    return (
      pad(d.getHours()) +
      ":" +
      pad(d.getMinutes()) +
      " ngày " +
      pad(d.getDate()) +
      "/" +
      pad(d.getMonth() + 1) +
      "/" +
      d.getFullYear()
    );
  }

  function renderOrderLookupResult(container, orderData) {
    container.innerHTML = "";

    const statusKey = normalizeOrderStatusKey(orderData.trangThai);
    const statusMeta = ORDER_STATUS_META[statusKey] || ORDER_STATUS_META["cho xac nhan"];

    // 1. Hàng tiêu đề mã đơn + nhãn trạng thái
    const topBar = document.createElement("div");
    topBar.className = "lookup-status-top";

    const topLeft = document.createElement("div");
    const codeHeading = document.createElement("h2");
    codeHeading.className = "lookup-code-heading";
    codeHeading.textContent = "Đơn hàng " + (orderData.maDonHang || "");
    const timeSub = document.createElement("p");
    timeSub.className = "lookup-time-sub";
    timeSub.textContent = "Đặt lúc: " + formatVietnameseDateTime(orderData.thoiGianTaoISO);
    topLeft.appendChild(codeHeading);
    topLeft.appendChild(timeSub);

    const badge = document.createElement("span");
    badge.className = "order-status-badge " + statusMeta.badgeClass;
    badge.textContent = statusMeta.label;

    topBar.appendChild(topLeft);
    topBar.appendChild(badge);
    container.appendChild(topBar);

    // 2. Thanh tiến trình 4 bước (ẩn nếu đơn đã hủy)
    if (statusMeta.stepIndex > 0) {
      const stepsWrap = document.createElement("div");
      stepsWrap.className = "order-progress-steps";
      const stepLabels = [
        "Chờ xác nhận",
        "Đóng gói mứt",
        "Đang giao hàng",
        "Giao thành công"
      ];
      stepLabels.forEach(function (lbl, idx) {
        const num = idx + 1;
        const item = document.createElement("div");
        let cls = "progress-step-item";
        if (num < statusMeta.stepIndex) cls += " is-completed";
        else if (num === statusMeta.stepIndex) cls += " is-current";
        item.className = cls;

        const circle = document.createElement("span");
        circle.className = "progress-step-num";
        circle.textContent = num < statusMeta.stepIndex ? "✓" : String(num);

        const text = document.createElement("span");
        text.className = "progress-step-label";
        text.textContent = lbl;

        item.appendChild(circle);
        item.appendChild(text);
        stepsWrap.appendChild(item);
      });
      container.appendChild(stepsWrap);
    }

    // 3. Ghi chú vận đơn / phản hồi từ cửa hàng (nếu chủ shop cập nhật trên Firestore)
    if (orderData.ghiChuCuaHang || orderData.maVanDon) {
      const shopNote = document.createElement("div");
      shopNote.className = "lookup-shop-note";
      const parts = [];
      if (orderData.maVanDon) {
        parts.push("Mã vận đơn: " + String(orderData.maVanDon));
      }
      if (orderData.ghiChuCuaHang) {
        parts.push("Cập nhật từ cơ sở: " + String(orderData.ghiChuCuaHang));
      }
      shopNote.textContent = parts.join(" • ");
      container.appendChild(shopNote);
    }

    // 4. Thông tin người nhận & giao nhận
    const infoBox = document.createElement("div");
    infoBox.className = "lookup-info-box";

    function appendRow(label, val) {
      const r = document.createElement("div");
      r.className = "lookup-info-row";
      const s = document.createElement("span");
      s.textContent = label;
      const st = document.createElement("strong");
      st.textContent = val;
      r.appendChild(s);
      r.appendChild(st);
      infoBox.appendChild(r);
    }

    appendRow("Người nhận:", orderData.hoTen || "—");
    appendRow("Số điện thoại:", orderData.soDienThoai || "—");
    appendRow("Địa chỉ giao hàng:", orderData.diaChi || "—");
    if (orderData.ghiChu) {
      appendRow("Ghi chú của khách:", orderData.ghiChu);
    }
    appendRow("Thanh toán:", "Tiền mặt khi nhận hàng (COD)");
    appendRow(
      "Vận chuyển:",
      orderData.chinhSachVanChuyen || "Miễn phí trong tỉnh Bến Tre (ngoài tỉnh báo theo khối lượng)"
    );
    container.appendChild(infoBox);

    // 5. Danh sách sản phẩm đã đặt
    const itemsTitle = document.createElement("h3");
    itemsTitle.className = "lookup-items-title";
    itemsTitle.textContent =
      "Sản phẩm đã đặt (" + (Number(orderData.tongSoLuong) || 0) + " gói)";
    container.appendChild(itemsTitle);

    const itemsList = document.createElement("div");
    itemsList.className = "lookup-items-list";
    const itemsArr = Array.isArray(orderData.danhSachMon) ? orderData.danhSachMon : [];
    itemsArr.forEach(function (item) {
      const row = document.createElement("div");
      row.className = "lookup-item-row";

      const left = document.createElement("div");
      const nameEl = document.createElement("span");
      nameEl.className = "lookup-item-name";
      nameEl.textContent = item.tenSanPham || "Mứt dừa sên tay";
      const qtyEl = document.createElement("span");
      qtyEl.className = "lookup-item-qty";
      qtyEl.textContent =
        formatVND(item.donGia || 0) + " × " + (Number(item.soLuong) || 1) + " gói";
      left.appendChild(nameEl);
      left.appendChild(qtyEl);

      const right = document.createElement("span");
      right.className = "lookup-item-total";
      right.textContent = formatVND(item.thanhTien || 0);

      row.appendChild(left);
      row.appendChild(right);
      itemsList.appendChild(row);
    });
    container.appendChild(itemsList);

    // 6. Tổng tiền hàng COD
    const summaryBox = document.createElement("div");
    summaryBox.className = "cart-summary";
    const totalRow = document.createElement("div");
    totalRow.className = "summary-row summary-total";
    const totalLbl = document.createElement("span");
    totalLbl.textContent = "Tổng tiền hàng (COD):";
    const totalVal = document.createElement("strong");
    totalVal.className = "total-price";
    totalVal.textContent = formatVND(orderData.tongThanhToan || orderData.tamTinh || 0);
    totalRow.appendChild(totalLbl);
    totalRow.appendChild(totalVal);
    summaryBox.appendChild(totalRow);
    container.appendChild(summaryBox);

    // 7. Các nút hỗ trợ nhanh cho đơn hàng này
    const actionsRow = document.createElement("div");
    actionsRow.className = "lookup-support-actions";

    const askLink = document.createElement("a");
    askLink.className = "btn btn-outline-dark btn-sm";
    askLink.href =
      "lien-he.html?nhucau=don-hang&madon=" + encodeURIComponent(orderData.maDonHang || "");
    askLink.textContent = "Gửi yêu cầu hỗ trợ đơn này";

    const zaloBtn = document.createElement("a");
    zaloBtn.className = "btn btn-outline-dark btn-sm";
    zaloBtn.href = "https://zalo.me/0399154451";
    zaloBtn.target = "_blank";
    zaloBtn.rel = "noopener noreferrer";
    zaloBtn.textContent = "Zalo: 0399 154 451 ↗";

    const mailBtn = document.createElement("a");
    mailBtn.className = "btn btn-outline-dark btn-sm";
    mailBtn.href =
      "mailto:chutngotque@gmail.com?subject=" +
      encodeURIComponent("Hỗ trợ đơn hàng " + (orderData.maDonHang || ""));
    mailBtn.textContent = "Email: chutngotque@gmail.com";

    actionsRow.appendChild(askLink);
    actionsRow.appendChild(zaloBtn);
    actionsRow.appendChild(mailBtn);
    container.appendChild(actionsRow);
  }

  function setupOrderLookupPage() {
    const lookupForm = document.getElementById("order-lookup-form");
    if (!lookupForm) return;

    const codeInput = document.getElementById("lookup-order-code");
    const phoneInput = document.getElementById("lookup-order-phone");
    const submitBtn = document.getElementById("submit-lookup-btn");
    const codeErr = document.getElementById("error-lookup-code");
    const phoneErr = document.getElementById("error-lookup-phone");
    const errorBanner = document.getElementById("lookup-error-banner");
    const placeholderCard = document.getElementById("lookup-placeholder-card");
    const resultsListEl =
      document.getElementById("lookup-results-list") ||
      document.getElementById("lookup-result-card");
    const recentBox = document.getElementById("recent-orders-box");
    const recentPills = document.getElementById("recent-orders-pills");

    getFirestoreContext().catch(function () {});

    function renderOrdersCollection(orders, cleanPhone) {
      if (!resultsListEl) return;
      resultsListEl.innerHTML = "";

      if (orders.length > 1) {
        const countBanner = document.createElement("div");
        countBanner.className = "lookup-count-banner";
        countBanner.textContent =
          "Tìm thấy " +
          orders.length +
          " đơn hàng đặt bằng số " +
          cleanPhone +
          " (xếp mới nhất lên đầu):";
        resultsListEl.appendChild(countBanner);
      }

      orders.forEach(function (orderData) {
        const card = document.createElement("div");
        card.className = "lookup-result-card card-box";
        renderOrderLookupResult(card, orderData);
        resultsListEl.appendChild(card);
      });

      resultsListEl.hidden = false;
      resultsListEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }

    async function performLookup() {
      if (isLookingUpOrder) return;

      const rawPhone = phoneInput ? phoneInput.value.trim() : "";
      const cleanPhone = rawPhone.replace(/[\s.\-()]/g, "");
      const rawCode = codeInput ? codeInput.value.trim().toUpperCase() : "";

      if (codeInput && codeInput.value !== rawCode) {
        codeInput.value = rawCode;
      }

      let errCount = 0;
      let firstInvalid = null;

      // Bắt buộc duy nhất Số điện thoại nhận hàng
      if (!rawPhone) {
        setFieldError(phoneInput, phoneErr, "Vui lòng nhập số điện thoại lúc đặt hàng.");
        firstInvalid = firstInvalid || phoneInput;
        errCount += 1;
      } else if (!isValidVietnamPhone(rawPhone)) {
        setFieldError(phoneInput, phoneErr, "Số điện thoại không hợp lệ (cần đúng 10 chữ số).");
        firstInvalid = firstInvalid || phoneInput;
        errCount += 1;
      } else {
        setFieldError(phoneInput, phoneErr, "");
      }

      // Mã đơn hàng KHÔNG bắt buộc — chỉ kiểm tra định dạng nếu khách có nhập
      if (rawCode && !/^CNQ-\d{6}-[A-Z0-9]{6,8}$/.test(rawCode)) {
        setFieldError(
          codeInput,
          codeErr,
          "Mã đơn hàng chưa đúng định dạng (bỏ trống nếu chỉ muốn tìm theo số điện thoại)."
        );
        firstInvalid = firstInvalid || codeInput;
        errCount += 1;
      } else {
        setFieldError(codeInput, codeErr, "");
      }

      if (errCount > 0) {
        if (errorBanner) errorBanner.hidden = true;
        if (firstInvalid && typeof firstInvalid.focus === "function") firstInvalid.focus();
        return;
      }

      if (errorBanner) {
        errorBanner.hidden = true;
        errorBanner.textContent = "";
      }

      isLookingUpOrder = true;
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.setAttribute("aria-disabled", "true");
        submitBtn.textContent = "Đang tra cứu...";
      }

      try {
        let matchedOrders = [];
        if (rawCode) {
          const singleOrder = await fetchOrderFromFirestore(rawCode);
          const storedPhone =
            singleOrder && singleOrder.soDienThoai
              ? String(singleOrder.soDienThoai).replace(/[\s.\-()]/g, "")
              : "";
          if (singleOrder && storedPhone === cleanPhone) {
            matchedOrders = [singleOrder];
          }
        } else {
          matchedOrders = await fetchOrdersByPhoneFromFirestore(cleanPhone);
        }

        isLookingUpOrder = false;
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.removeAttribute("aria-disabled");
          submitBtn.textContent = "Xem đơn hàng của tôi";
        }

        if (matchedOrders.length === 0) {
          if (resultsListEl) resultsListEl.hidden = true;
          if (placeholderCard) placeholderCard.hidden = false;
          if (errorBanner) {
            errorBanner.textContent = rawCode
              ? "Không tìm thấy đơn hàng " +
                rawCode +
                " khớp với số điện thoại " +
                cleanPhone +
                ". Bạn có thể xóa trống ô Mã đơn hàng để xem tất cả đơn của số điện thoại này."
              : "Chưa tìm thấy đơn hàng nào đặt bằng số điện thoại " +
                cleanPhone +
                ". Vui lòng kiểm tra lại số điện thoại lúc đặt hàng.";
            errorBanner.hidden = false;
          }
          return;
        }

        if (placeholderCard) placeholderCard.hidden = true;
        renderOrdersCollection(matchedOrders, cleanPhone);
      } catch (err) {
        isLookingUpOrder = false;
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.removeAttribute("aria-disabled");
          submitBtn.textContent = "Xem đơn hàng của tôi";
        }
        if (errorBanner) {
          errorBanner.textContent =
            "Không thể kết nối máy chủ tra cứu đơn hàng. Vui lòng kiểm tra mạng và thử lại sau ít giây.";
          errorBanner.hidden = false;
        }
      }
    }

    const recentOrders = loadRecentOrdersFromStorage();
    if (recentBox && recentPills && recentOrders.length > 0) {
      recentPills.innerHTML = "";
      const seenPhones = {};
      recentOrders.forEach(function (entry) {
        const pDigits = String(entry.soDienThoai || "").replace(/[\s.\-()]/g, "");
        if (!pDigits || seenPhones[pDigits]) return;
        seenPhones[pDigits] = true;

        const pill = document.createElement("button");
        pill.type = "button";
        pill.className = "recent-order-pill";
        pill.textContent = "SĐT " + pDigits;
        pill.addEventListener("click", function () {
          if (phoneInput) phoneInput.value = pDigits;
          if (codeInput) codeInput.value = "";
          performLookup();
        });
        recentPills.appendChild(pill);
      });
      if (recentPills.children.length > 0) {
        recentBox.hidden = false;
      }
    }

    if (codeInput) {
      codeInput.addEventListener("input", function () {
        setFieldError(codeInput, codeErr, "");
      });
    }
    if (phoneInput) {
      phoneInput.addEventListener("input", function () {
        if (isValidVietnamPhone(phoneInput.value.trim())) setFieldError(phoneInput, phoneErr, "");
      });
    }

    lookupForm.addEventListener("submit", function (e) {
      e.preventDefault();
      performLookup();
    });

    try {
      const params = new URLSearchParams(window.location.search);
      const sdtParam = params.get("sdt");
      const madonParam = params.get("madon");

      if (sdtParam && phoneInput) {
        phoneInput.value = sdtParam.trim();
      }
      if (madonParam && codeInput) {
        const cleanMadon = madonParam.trim().toUpperCase();
        codeInput.value = cleanMadon;
        if (!sdtParam) {
          const matchedRecent = recentOrders.find(function (r) {
            return r.maDonHang === cleanMadon;
          });
          if (matchedRecent && phoneInput) {
            phoneInput.value = matchedRecent.soDienThoai;
          }
        }
      }

      if (phoneInput && isValidVietnamPhone(phoneInput.value.trim())) {
        performLookup();
      } else if (phoneInput) {
        phoneInput.focus();
      }
    } catch (err) {
      // Bỏ qua
    }
  }

  function setupModalEvents() {
    const modal = document.getElementById("order-success-modal");
    if (!modal) return;

    modal.addEventListener("click", function (e) {
      if (e.target === modal) modal.hidden = true;
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !modal.hidden) modal.hidden = true;
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    setupAnimatedHomeSearchBar();
    renderHomeQuickFilters();
    renderFeaturedProducts();
    renderCategoryFilters();
    renderProductsGrid();
    setupCatalogToolbarEvents();
    setupProductDetailModal();
    renderCart();
    setupCheckoutForm();
    setupContactForm();
    setupOrderLookupPage();
    setupModalEvents();
  });
})();
