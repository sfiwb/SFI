// booklets_view.js
// Handles booklets catalog rendering, category filtering, 3D PDF Viewer, and book sharing

const bookletsData = [
    // 1. Politics & Philosophy
    {
        id: "marxist-leninism",
        title: "মার্কসবাদ লেনিনবাদ তত্ত্বে ও প্রয়োগে",
        author: "কমরেড প্রমোদ দাশগুপ্ত",
        category: "politics",
        categoryBn: "রাজনীতি ও দর্শন",
        year: "২০২৪",
        pages: "১১২ পৃষ্ঠা",
        emoji: "📖"
    },
    {
        id: "marxist-philosophy",
        title: "মার্ক্সীয় দর্শন ও সমাজবিজ্ঞানের ভূমিকা",
        author: "ডি. পি. চট্টোপাধ্যায়",
        category: "politics",
        categoryBn: "রাজনীতি ও দর্শন",
        year: "২০২৪",
        pages: "৮৪ পৃষ্ঠা",
        emoji: "☭"
    },
    {
        id: "communist-manifesto",
        title: "কমিউনিস্ট পার্টির ইশতেহার",
        author: "কার্ল মার্ক্স ও ফ্রিডরিখ এঙ্গেলস",
        category: "politics",
        categoryBn: "রাজনীতি ও দর্শন",
        year: "২০২৪",
        pages: "৬৪ পৃষ্ঠা",
        emoji: "🚩"
    },
    // 2. History & Society
    {
        id: "independence-struggle",
        title: "জেলে ত্রিশ বছর ও পাক-ভারতের স্বাধীনতা সংগ্রাম",
        author: "ট্রেলোক্যনাথ চক্রবর্তী",
        category: "history",
        categoryBn: "ইতিহাস ও সমাজ",
        year: "২০২৩",
        pages: "৩২০ পৃষ্ঠা",
        emoji: "⚔️"
    },
    {
        id: "tebhaga-movement",
        title: "তেভাগার সংগ্রাম - ফিরে দেখা",
        author: "সুপ্রকাশ রায়",
        category: "history",
        categoryBn: "ইতিহাস ও সমাজ",
        year: "২০২৪",
        pages: "১১২ পৃষ্ঠা",
        emoji: "🌾"
    },
    {
        id: "student-movement-history",
        title: "ছাত্র আন্দোলনের ইতিহাস (তৃতীয় খণ্ড)",
        author: "ছাত্র সংগ্রাম পরিষদ",
        category: "history",
        categoryBn: "ইতিহাস ও সমাজ",
        year: "২০২৪",
        pages: "১৪৪ পৃষ্ঠা",
        emoji: "🎓"
    },
    // 3. Liberation War
    {
        id: "liberation-war",
        title: "বাংলাদেশের মুক্তিযুদ্ধ",
        author: "ড. মফিজুল ইসলাম",
        category: "liberation",
        categoryBn: "মুক্তিযুদ্ধ ও গণ আন্দোলন",
        year: "২০২৪",
        pages: "১৮০ পৃষ্ঠা",
        emoji: "🇧🇩"
    },
    {
        id: "mass-uprising-69",
        title: "ঊনসত্তরের গণঅভ্যুত্থান",
        author: "আলি আনোয়ার",
        category: "liberation",
        categoryBn: "মুক্তিযুদ্ধ ও গণ আন্দোলন",
        year: "২০২৪",
        pages: "৯৬ পৃষ্ঠা",
        emoji: "🗳️"
    },
    {
        id: "guerrilla-war",
        title: "বাংলাদেশের গেরিলা যুদ্ধ",
        author: "মেজর এটিএম হায়দার",
        category: "liberation",
        categoryBn: "মুক্তিযুদ্ধ ও গণ আন্দোলন",
        year: "২০২৪",
        pages: "১২৮ পৃষ্ঠা",
        emoji: "🕊️"
    },
    // 4. Literature & Novels
    {
        id: "sonar-peyala",
        title: "সোনার পেয়ালা",
        author: "সৈয়দ মুজতবা আলী",
        category: "literature",
        categoryBn: "সাহিত্য ও উপন্যাস",
        year: "২০২৪",
        pages: "১৬০ পৃষ্ঠা",
        emoji: "⛵"
    },
    {
        id: "romanchokor-muhurto",
        title: "রোমাঞ্চকর সতেরটি মুহূর্ত",
        author: "অনুবাদ ও সম্পাদনা",
        category: "literature",
        categoryBn: "সাহিত্য ও উপন্যাস",
        year: "২০২৪",
        pages: "১১২ পৃষ্ঠা",
        emoji: "🍂"
    },
    {
        id: "rachanasaptak",
        title: "রচনাসপ্তক",
        author: "নিকোলাই গোগোল",
        category: "literature",
        categoryBn: "সাহিত্য ও উপন্যাস",
        year: "২০২৪",
        pages: "২৪০ পৃষ্ঠা",
        emoji: "📖"
    },
    // 5. Banned & Rare
    {
        id: "yugabani",
        title: "যুগবাণী",
        author: "কাজী নজরুল ইসলাম",
        category: "banned",
        categoryBn: "নিষিদ্ধ ও দুষ্প্রাপ্য বই",
        year: "২০২৫",
        pages: "৯৬ পৃষ্ঠা",
        emoji: "📯"
    },
    {
        id: "interimnama",
        title: "ইন্টেরিমনামা",
        author: "বিপ্লবী পুস্তিকা",
        category: "banned",
        categoryBn: "নিষিদ্ধ ও দুষ্প্রাপ্য বই",
        year: "২০২৬",
        pages: "৮০ পৃষ্ঠা",
        emoji: "🚫"
    },
    {
        id: "party-working-method",
        title: "পার্টির কাজের পদ্ধতি",
        author: "কমরেড মুজফফর আহমদ",
        category: "banned",
        categoryBn: "নিষিদ্ধ ও দুষ্প্রাপ্য বই",
        year: "২০২৫",
        pages: "৪৮ পৃষ্ঠা",
        emoji: "🕯️"
    }
];

// PDF.js global variables
let currentPdf = null;
let currentPageNum = 1;
let currentZoomScale = 1.0;
let activeBookId = "";

// Configure PDF.js Worker
if (typeof pdfjsLib !== 'undefined') {
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
}

document.addEventListener("DOMContentLoaded", () => {
    renderBookletsGrid();
    setupCategoryFilters();
    checkUrlQueryParams();
});

// Render booklet cards
function renderBookletsGrid(categoryFilter = "all") {
    const grid = document.getElementById("bookletsGrid");
    if (!grid) return;
    
    grid.innerHTML = "";
    const filtered = categoryFilter === "all" 
        ? bookletsData 
        : bookletsData.filter(b => b.category === categoryFilter);
        
    filtered.forEach(book => {
        const cardHtml = `
            <div class="col-lg-4 col-md-6 mb-4 booklet-card-item">
                <div class="booklet-card">
                    <div class="booklet-cover">
                        <img src="assets/images/booklets/${book.id}.webp" class="img-fluid booklet-cover-img" alt="${book.title} cover" loading="lazy" decoding="async" data-emoji="${book.emoji || '📕'}" data-category-label="${book.categoryBn}">
                        <span class="booklet-tag">${book.categoryBn}</span>
                    </div>
                    <div class="booklet-body">
                        <h3>${book.title}</h3>
                        <p class="mb-2 text-muted small"><i class="fas fa-feather-alt me-1 text-danger"></i> লেখক/উৎস: ${book.author}</p>
                        <div class="booklet-meta">
                            <span><i class="far fa-calendar-alt me-1"></i>${book.year}</span>
                            <span><i class="far fa-file-pdf me-1"></i>${book.pages}</span>
                        </div>
                        <p class="small text-muted mt-2 mb-3">ভারতের ছাত্র ফেডারেশন (SFI) পশ্চিমবঙ্গ রাজ্য কমিটির ডিজিটাল প্রকাশনা সংগ্রহ।</p>
                        <div class="d-flex gap-2 mt-auto">
                            <button class="btn btn-outline-danger btn-sm flex-fill py-2" onclick="open3dViewer('${book.id}')">
                                <i class="fas fa-book-open me-1"></i> অনলাইনে পড়ুন
                            </button>
                            <button class="btn btn-danger btn-sm flex-fill py-2" onclick="openDownloadForm('${book.id}', '${book.title}')">
                                <i class="fas fa-download me-1"></i> ডাউনলোড
                            </button>
                        </div>
                        <button class="btn btn-link text-danger mt-3 w-100 text-center text-sm p-0 border-0 bg-transparent" onclick="shareBookLink('${book.id}')" style="font-size: 0.82rem; text-decoration: none;">
                            <i class="fas fa-share-alt me-1"></i> শেয়ার লিংক কপি করুন
                        </button>
                    </div>
                </div>
            </div>
        `;
        grid.insertAdjacentHTML("beforeend", cardHtml);
        const insertedCard = grid.lastElementChild;
        const coverImg = insertedCard && insertedCard.querySelector(".booklet-cover-img");
        if (coverImg) {
            coverImg.addEventListener("error", function handleCoverError() {
                const fallback = document.createElement("div");
                fallback.className = "booklet-cover-fallback";
                const emojiSpan = document.createElement("span");
                emojiSpan.className = "fallback-emoji";
                emojiSpan.textContent = coverImg.getAttribute("data-emoji") || "📕";
                const labelSpan = document.createElement("span");
                labelSpan.className = "fallback-label";
                labelSpan.textContent = coverImg.getAttribute("data-category-label") || "";
                fallback.append(emojiSpan, labelSpan);
                coverImg.replaceWith(fallback);
            }, { once: true });
        }
    });
}

// Setup category buttons
function setupCategoryFilters() {
    const buttons = document.querySelectorAll(".btn-filter");
    buttons.forEach(btn => {
        btn.addEventListener("click", function() {
            buttons.forEach(b => b.classList.remove("active"));
            this.classList.add("active");
            const cat = this.getAttribute("data-category");
            renderBookletsGrid(cat);
        });
    });
}

// Share Book Link
function shareBookLink(bookId) {
    const shareUrl = `${window.location.origin}${window.location.pathname}?book=${bookId}`;
    navigator.clipboard.writeText(shareUrl).then(() => {
        alert("শেয়ার করার লিংক কপি করা হয়েছে: " + shareUrl);
    }).catch(err => {
        console.error("Link copy failed:", err);
    });
}

// Query parameters check on load
function checkUrlQueryParams() {
    const urlParams = new URLSearchParams(window.location.search);
    const bookId = urlParams.get("book");
    if (bookId) {
        const bookExists = bookletsData.find(b => b.id === bookId);
        if (bookExists) {
            setTimeout(() => {
                const bookletsSec = document.querySelector(".booklets-section");
                if (bookletsSec) {
                    bookletsSec.scrollIntoView({ behavior: "smooth" });
                }
                open3dViewer(bookId);
            }, 1000);
        }
    }
}

// ==========================================
// 3D PDF VIEWER ENGINE
// ==========================================

function open3dViewer(bookId) {
    activeBookId = bookId;
    const book = bookletsData.find(b => b.id === bookId);
    if (!book) return;
    
    document.getElementById("viewerBookTitle").textContent = book.title;
    document.getElementById("viewerBookAuthor").textContent = `লেখক/উৎস: ${book.author}`;
    
    // Show Modal
    const viewerModal = new bootstrap.Modal(document.getElementById('viewerModal'));
    viewerModal.show();
    
    // Disable right-click & key combinations inside modal to protect PDF content
    const viewerModalEl = document.getElementById('viewerModal');
    viewerModalEl.addEventListener('contextmenu', blockDefaultEvent);
    viewerModalEl.addEventListener('keydown', blockPrintAndCopyKeys);
    
    // Render loading state
    document.getElementById("pageProgress").textContent = "লোডিং...";
    
    const url = `assets/docs/booklets/${bookId}.pdf`;
    
    if (typeof pdfjsLib === 'undefined') {
        alert("PDF Rendering library not loaded. Please try again.");
        return;
    }
    
    pdfjsLib.getDocument(url).promise.then(pdf => {
        currentPdf = pdf;
        currentPageNum = 1;
        currentZoomScale = 1.0;
        document.getElementById("zoomPercent").textContent = "100%";
        render3DViewerPages();
    }).catch(error => {
        console.error("PDF load failed:", error);
        document.getElementById("pageProgress").textContent = "লোড করতে ব্যর্থ হয়েছে!";
    });
}

function close3dViewer() {
    currentPdf = null;
    activeBookId = "";
    
    const viewerModalEl = document.getElementById('viewerModal');
    if (viewerModalEl) {
        viewerModalEl.removeEventListener('contextmenu', blockDefaultEvent);
        viewerModalEl.removeEventListener('keydown', blockPrintAndCopyKeys);
    }
}

function blockDefaultEvent(e) {
    e.preventDefault();
}

function blockPrintAndCopyKeys(e) {
    if (e.ctrlKey && (e.key === 'p' || e.key === 'c' || e.key === 's' || e.key === 'u') || e.key === 'F12') {
        e.preventDefault();
        alert("Security Lock: Content copying and printing are disabled.");
    }
}

// 3D Rendering of pages (left-right book flip style)
function render3DViewerPages() {
    if (!currentPdf) return;
    
    const totalPages = currentPdf.numPages;
    document.getElementById("pageProgress").textContent = `পৃষ্ঠা ${currentPageNum} / ${totalPages}`;
    
    document.getElementById("prevPageBtn").disabled = (currentPageNum === 1);
    document.getElementById("nextPageBtn").disabled = currentPageNum === 1
        ? totalPages <= 1
        : (currentPageNum + 1 >= totalPages);
    
    const leftPageWrap = document.getElementById("leftPageWrap");
    const rightPageWrap = document.getElementById("rightPageWrap");
    const bookContainer = document.getElementById("book3dContainer");
    
    bookContainer.style.transform = "rotateY(0deg) scale(1)";
    
    if (currentPageNum === 1) {
        leftPageWrap.style.visibility = "hidden";
        leftPageWrap.style.width = "0px";
        document.querySelector(".viewer-spine").style.display = "none";
        
        renderCanvasPage(1, "rightPageCanvas");
        rightPageWrap.style.visibility = "visible";
        rightPageWrap.style.width = "330px";
    } else {
        leftPageWrap.style.visibility = "visible";
        leftPageWrap.style.width = "330px";
        document.querySelector(".viewer-spine").style.display = "block";
        
        renderCanvasPage(currentPageNum, "leftPageCanvas");
        
        if (currentPageNum + 1 <= totalPages) {
            rightPageWrap.style.visibility = "visible";
            rightPageWrap.style.width = "330px";
            renderCanvasPage(currentPageNum + 1, "rightPageCanvas");
        } else {
            rightPageWrap.style.visibility = "hidden";
            rightPageWrap.style.width = "0px";
        }
    }
}

function renderCanvasPage(pageNum, canvasId) {
    currentPdf.getPage(pageNum).then(page => {
        const canvas = document.getElementById(canvasId);
        const context = canvas.getContext('2d');
        
        const viewport = page.getViewport({ scale: currentZoomScale * 1.5 });
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        
        const renderContext = {
            canvasContext: context,
            viewport: viewport
        };
        page.render(renderContext);
    });
}

function prevViewerPage() {
    if (currentPageNum <= 1) return;
    
    const rightCanvas = document.getElementById("rightPageCanvas");
    rightCanvas.classList.add("page-flip-right");
    
    setTimeout(() => {
        rightCanvas.classList.remove("page-flip-right");
        if (currentPageNum === 2) {
            currentPageNum = 1;
        } else {
            currentPageNum -= 2;
        }
        render3DViewerPages();
    }, 400);
}

function nextViewerPage() {
    if (!currentPdf) return;
    const totalPages = currentPdf.numPages;
    if (currentPageNum >= totalPages) return;
    
    const leftCanvas = document.getElementById("leftPageCanvas");
    leftCanvas.classList.add("page-flip-left");
    
    setTimeout(() => {
        leftCanvas.classList.remove("page-flip-left");
        if (currentPageNum === 1) {
            currentPageNum = 2;
        } else {
            currentPageNum += 2;
        }
        render3DViewerPages();
    }, 400);
}

// Zoom functionality
function zoomInViewer() {
    if (currentZoomScale >= 2.0) return;
    currentZoomScale += 0.25;
    document.getElementById("zoomPercent").textContent = `${Math.round(currentZoomScale * 100)}%`;
    render3DViewerPages();
}

function zoomOutViewer() {
    if (currentZoomScale <= 0.75) return;
    currentZoomScale -= 0.25;
    document.getElementById("zoomPercent").textContent = `${Math.round(currentZoomScale * 100)}%`;
    render3DViewerPages();
}

// Fullscreen mode inside viewer viewport
function toggleFullscreenViewer() {
    const viewport = document.querySelector(".viewer-3d-viewport");
    if (!document.fullscreenElement) {
        viewport.requestFullscreen().catch(err => {
            console.error(`Fullscreen request failed: ${err.message}`);
        });
    } else {
        document.exitFullscreen();
    }
}

// Open download modal and prepopulate book title
function openDownloadForm(bookId, bookTitle) {
    const bookTitleInput = document.getElementById("dlBookName");
    if (bookTitleInput) {
        bookTitleInput.value = bookTitle;
        bookTitleInput.setAttribute("data-book-id", bookId);
    }
    
    document.getElementById("formFieldsStep").style.display = "block";
    document.getElementById("otpFieldsStep").style.display = "none";
    
    const downloadModal = new bootstrap.Modal(document.getElementById('downloadModal'));
    downloadModal.show();
    
    if (window.initializeBookletsRecaptcha) {
        window.initializeBookletsRecaptcha();
    }
}
