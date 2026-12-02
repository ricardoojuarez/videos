const films = [
    { id: "video1", title: "Video 1 — 1ro Ejecutivo", team: "1ro Ejecutivo", description: "Una historia breve para disfrutar y descubrir en la muestra.", video: "video1.mp4" },
    { id: "video2", title: "Video 2 — 1ro Ejecutivo", team: "1ro Ejecutivo", description: "Una propuesta audiovisual diferente presentada en esta selección.", video: "video2.mp4" },
    { id: "video3", title: "Video 3 — 5to Ejecutivo", team: "5to Ejecutivo", description: "Un cortometraje que invita a conocer otra mirada.", video: "video3.mp4" }
];

const groups = [
    { id: "grupo-1", name: "1ro Computación", specialty: "Computación", palette: "coral" },
    { id: "grupo-2", name: "1ro Ejecutivo", specialty: "Ejecutivo", palette: "blue" },
    { id: "grupo-3", name: "3ro Computación", specialty: "Computación", palette: "yellow" },
    { id: "grupo-4", name: "3ro Ejecutivo", specialty: "Ejecutivo", palette: "lilac" },
    { id: "grupo-5", name: "5to Computación", specialty: "Computación", palette: "green" },
    { id: "grupo-6", name: "5to Ejecutivo", specialty: "Ejecutivo", palette: "orange" }
];

function setVideo(videoElement, film) {
    videoElement.src = film.video;
    videoElement.load();
}

function initNavigationScroll() {
    document.querySelectorAll(".nav-scroll-wrap").forEach((wrapper) => {
        const nav = wrapper.querySelector(".main-nav");
        const arrows = [...wrapper.querySelectorAll(".nav-arrow")];
        const leftArrow = arrows.find((arrow) => arrow.dataset.scroll === "-1");
        const rightArrow = arrows.find((arrow) => arrow.dataset.scroll === "1");
        if (!nav || !leftArrow || !rightArrow) return;

        function updateArrows() {
            const canScroll = nav.scrollWidth > nav.clientWidth + 1;
            leftArrow.hidden = !canScroll;
            rightArrow.hidden = !canScroll;
            leftArrow.disabled = nav.scrollLeft <= 1;
            rightArrow.disabled = nav.scrollLeft + nav.clientWidth >= nav.scrollWidth - 1;
        }

        leftArrow.addEventListener("click", () => nav.scrollBy({ left: -nav.clientWidth * 0.75, behavior: "smooth" }));
        rightArrow.addEventListener("click", () => nav.scrollBy({ left: nav.clientWidth * 0.75, behavior: "smooth" }));
        nav.addEventListener("scroll", updateArrows, { passive: true });
        window.addEventListener("resize", updateArrows);
        updateArrows();
    });
}

function initCarousel() {
    const video = document.querySelector("#reproductor");
    if (!video) return;

    const title = document.querySelector("#titulo");
    const description = document.querySelector("#film-description");
    const team = document.querySelector("#film-team");
    const number = document.querySelector("#film-number");
    const position = document.querySelector("#carousel-position");
    const resumeButton = document.querySelector("#resume-film");
    const resumeStatus = document.querySelector("#resume-status");
    const rouletteWheel = document.querySelector("#video-roulette");
    const randomButton = document.querySelector("#random-film");
    const previousButton = document.querySelector("#previous-film");
    const nextButton = document.querySelector("#next-film");
    let activeIndex = Math.floor(Math.random() * films.length);
    let activeFilm = null;
    let lastSavedSecond = 0;
    let wheelRotation = 0;
    let rouletteSpinning = false;

    function progressKey() {
        return `fuera-de-cuadro-progreso-${activeFilm.id}`;
    }

    function formatTime(seconds) {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = Math.floor(seconds % 60);
        return `${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
    }

    function restoreProgress() {
        resumeButton.disabled = true;
        resumeButton.dataset.position = "";
        lastSavedSecond = 0;

        try {
            const savedPosition = Number(localStorage.getItem(progressKey()));
            if (Number.isFinite(savedPosition) && Number.isFinite(video.duration) && savedPosition > 0 && savedPosition < video.duration - 1) {
                resumeButton.disabled = false;
                resumeButton.dataset.position = String(savedPosition);
                resumeStatus.textContent = `Progreso guardado: ${formatTime(savedPosition)}`;
                lastSavedSecond = Math.floor(savedPosition);
                return;
            }
            resumeStatus.textContent = "Aún no hay progreso guardado.";
        } catch (error) {
            resumeStatus.textContent = "No se pudo leer el progreso guardado.";
        }
    }

    function saveProgress() {
        const second = Math.floor(video.currentTime);
        if (!activeFilm || !Number.isFinite(video.duration) || second <= 0 || second === lastSavedSecond || second >= video.duration - 1) return;

        try {
            localStorage.setItem(progressKey(), String(second));
            lastSavedSecond = second;
            resumeButton.disabled = false;
            resumeButton.dataset.position = String(second);
            resumeStatus.textContent = `Progreso guardado: ${formatTime(second)}`;
        } catch (error) {
            resumeStatus.textContent = "No se pudo guardar el progreso.";
        }
    }

    video.addEventListener("loadedmetadata", restoreProgress);
    video.addEventListener("timeupdate", saveProgress);
    video.addEventListener("error", () => {
        resumeStatus.textContent = "No se pudo cargar este video.";
        resumeButton.disabled = true;
    });
    video.addEventListener("ended", () => {
        try {
            localStorage.removeItem(progressKey());
            resumeButton.disabled = true;
            resumeButton.dataset.position = "";
            resumeStatus.textContent = "Video terminado.";
        } catch (error) {
            resumeStatus.textContent = "No se pudo borrar el progreso del video.";
        }
    });

    resumeButton.addEventListener("click", () => {
        const savedPosition = Number(resumeButton.dataset.position);
        if (!Number.isFinite(savedPosition) || savedPosition <= 0) return;
        video.currentTime = savedPosition;
        video.play().then(() => {
            resumeStatus.textContent = `Reanudando desde ${formatTime(savedPosition)}.`;
        }).catch(() => {
            resumeStatus.textContent = "Pulsa reproducir en el video para continuar.";
        });
    });

    function showFilm(index) {
        activeIndex = (index + films.length) % films.length;
        const film = films[activeIndex];
        activeFilm = film;
        resumeButton.disabled = true;
        resumeButton.dataset.position = "";
        resumeStatus.textContent = "El progreso se guarda automáticamente.";
        setVideo(video, film);
        title.textContent = film.title;
        description.textContent = film.description;
        team.textContent = film.team.toUpperCase();
        number.textContent = `VIDEO ${String(activeIndex + 1).padStart(2, "0")}`;
        position.textContent = `${String(activeIndex + 1).padStart(2, "0")} / ${String(films.length).padStart(2, "0")}`;
    }

    previousButton.addEventListener("click", () => showFilm(activeIndex - 1));
    nextButton.addEventListener("click", () => showFilm(activeIndex + 1));
    rouletteWheel.addEventListener("transitionend", () => {
        if (!rouletteSpinning) return;
        rouletteSpinning = false;
        showFilm(Number(rouletteWheel.dataset.result));
        randomButton.disabled = false;
        previousButton.disabled = false;
        nextButton.disabled = false;
    });
    randomButton.addEventListener("click", () => {
        if (rouletteSpinning) return;
        rouletteSpinning = true;
        randomButton.disabled = true;
        previousButton.disabled = true;
        nextButton.disabled = true;
        const result = Math.floor(Math.random() * films.length);
        const targetRotation = (360 - result * 120 + 360) % 360;
        const rotationFromCurrent = (targetRotation - (wheelRotation % 360) + 360) % 360;
        wheelRotation += 360 * 5 + rotationFromCurrent;
        rouletteWheel.dataset.result = String(result);
        rouletteWheel.style.transform = `rotate(${wheelRotation}deg)`;
    });
    showFilm(activeIndex);
    wheelRotation = (360 - activeIndex * 120 + 360) % 360;
    rouletteWheel.style.transform = `rotate(${wheelRotation}deg)`;
}

function initVoting() {
    const tableBody = document.querySelector("#vote-results");
    const status = document.querySelector("#vote-status");
    const clearButton = document.querySelector("#clear-votes");
    if (!tableBody || !status || !clearButton) return;

    const storageKey = "fuera-de-cuadro-votos";
    let voteCounts = {};

    try {
        const savedState = JSON.parse(localStorage.getItem(storageKey) || "{}");
        const savedCounts = savedState.counts && typeof savedState.counts === "object"
            ? savedState.counts
            : savedState;
        films.forEach((film) => {
            const count = savedCounts[film.id];
            if (Number.isSafeInteger(count) && count >= 0) voteCounts[film.id] = count;
        });
    } catch (error) {
        status.textContent = "No se pudieron cargar los votos guardados en este dispositivo.";
    }

    function renderResults() {
        const rankedFilms = films
            .map((film, originalPosition) => ({ film, originalPosition }))
            .sort((left, right) =>
                (voteCounts[right.film.id] || 0) - (voteCounts[left.film.id] || 0)
                || left.originalPosition - right.originalPosition
            );
        const rows = rankedFilms.map(({ film }, index) => {
            const row = document.createElement("tr");
            const rankCell = document.createElement("td");
            const titleCell = document.createElement("td");
            const countCell = document.createElement("td");
            const actionCell = document.createElement("td");
            const voteButton = document.createElement("button");

            rankCell.textContent = String(index + 1);
            titleCell.textContent = film.title;
            countCell.textContent = String(voteCounts[film.id] || 0);
            voteButton.className = "button button-primary vote-button";
            voteButton.type = "button";
            voteButton.dataset.filmId = film.id;
            voteButton.textContent = "Votar";
            actionCell.append(voteButton);
            row.append(rankCell, titleCell, countCell, actionCell);
            return row;
        });
        tableBody.replaceChildren(...rows);
    }

    tableBody.addEventListener("click", (event) => {
        const button = event.target.closest("button[data-film-id]");
        if (!button || !films.some((film) => film.id === button.dataset.filmId)) return;

        const selectedFilmId = button.dataset.filmId;
        const counts = { ...voteCounts };
        counts[selectedFilmId] = (counts[selectedFilmId] || 0) + 1;

        try {
            localStorage.setItem(storageKey, JSON.stringify({ counts }));
        } catch (error) {
            status.textContent = "No se pudo guardar tu voto. Inténtalo de nuevo.";
            return;
        }

        voteCounts = counts;
        const selectedFilm = films.find((film) => film.id === selectedFilmId);
        status.textContent = `¡Voto guardado para ${selectedFilm.title}! Puedes votar otra vez.`;
        renderResults();
    });

    clearButton.addEventListener("click", () => {
        try {
            localStorage.removeItem(storageKey);
        } catch (error) {
            status.textContent = "No se pudieron eliminar los votos guardados.";
            return;
        }

        voteCounts = {};
        status.textContent = "Se eliminaron los votos guardados en este dispositivo.";
        renderResults();
    });

    renderResults();
}

function initGroupPage() {
    const page = document.querySelector("[data-group]");
    if (!page) return;

    const groupIndex = Number(page.dataset.group) - 1;
    const group = groups[groupIndex];
    if (!group) {
        document.querySelector("#group-content").textContent = "No encontramos este equipo.";
        return;
    }

    document.title = `${group.name} — Fuera de cuadro`;
    const videoKey = `fuera-de-cuadro-video-${group.id}`;
    const groupFilms = films.filter((film) => film.team === group.name);
    const stars = Array.from({ length: 5 }, (_, index) => `
        <button class="rating-star" type="button" data-rating="${index + 1}" aria-label="Calificar con ${index + 1} ${index === 0 ? "estrella" : "estrellas"}">★</button>
    `).join("");
    const videoOptions = groupFilms.map((film) => `<option value="${film.id}">${film.title} (${film.video})</option>`).join("");
    const filmSection = groupFilms.length
        ? `
        <section class="group-film">
            <div class="group-film-heading">
                <div><p class="eyebrow">CORTOMETRAJE</p><h2 id="group-film-title">Selecciona un video</h2></div>
                <span class="film-team-tag" id="group-film-team">${group.name}</span>
            </div>
            <div class="group-video-wrap">
                <label class="video-picker-label" for="group-video-picker">Video del grupo</label>
                <select id="group-video-picker" class="video-picker">
                    <option value="">Selecciona un video</option>
                    ${videoOptions}
                </select>
                <video class="group-video" controls playsinline preload="metadata" aria-label="Reproductor de video del grupo"></video>
                <p class="film-description" id="group-film-description">Selecciona un video para ver su descripción.</p>
            </div>
            <div class="applause-box">
                <div><p class="eyebrow">APLAUSÓMETRO</p><h3>Califica este video</h3><p class="rating-feedback" aria-live="polite">Selecciona un video.</p></div>
                <div class="rating-stars" role="group" aria-label="Califica este grupo">${stars}</div>
            </div>
        </section>`
        : `
        <section class="group-film">
            <div class="group-film-heading">
                <div><p class="eyebrow">VIDEOS</p><h2>Aún no hay videos de este grupo</h2></div>
            </div>
        </section>`;

    document.querySelector("#group-content").innerHTML = `
        <section class="group-hero group-${group.palette}">
            <p class="eyebrow">GRUPO ${String(groupIndex + 1).padStart(2, "0")} · ${group.specialty.toUpperCase()}</p>
            <h1>${group.name}</h1>
            <p class="group-tagline">${group.specialty}</p>
            <span class="group-hero-mark" aria-hidden="true">${String(groupIndex + 1).padStart(2, "0")}</span>
        </section>
        <section class="group-intro">
            <h2>Equipo ${groupIndex + 1}</h2>
            <p>Por agregar.</p>
        </section>
        ${filmSection}
        <section class="members-section">
            <h2>Integrantes</h2>
            <p class="pending-members">Nombres por agregar.</p>
        </section>
        <nav class="group-pager" aria-label="Navegar entre equipos">
            <a href="grupo-${groupIndex === 0 ? 6 : groupIndex}.html">← Equipo anterior</a>
            <a href="index.html">Volver a la muestra</a>
            <a href="grupo-${groupIndex === 5 ? 1 : groupIndex + 2}.html">Siguiente equipo →</a>
        </nav>
    `;

    const video = document.querySelector(".group-video");
    const videoPicker = document.querySelector("#group-video-picker");
    if (!video || !videoPicker) return;

    const feedback = document.querySelector(".rating-feedback");
    const filmTitle = document.querySelector("#group-film-title");
    const filmTeam = document.querySelector("#group-film-team");
    const filmDescription = document.querySelector("#group-film-description");
    const starButtons = [...document.querySelectorAll(".rating-star")];
    let activeFilm = null;
    let ratingKey = "";

    function paintRating(rating) {
        starButtons.forEach((button) => {
            const selected = Number(button.dataset.rating) <= rating;
            button.classList.toggle("selected", selected);
            button.setAttribute("aria-pressed", String(Number(button.dataset.rating) === rating));
        });
        feedback.textContent = `¡Gracias! Tu aplauso: ${rating} de 5 estrellas.`;
    }

    function selectFilm(film) {
        activeFilm = film;
        starButtons.forEach((button) => {
            button.disabled = !film;
            button.classList.toggle("selected", false);
            button.setAttribute("aria-pressed", "false");
        });
        if (!film) {
            ratingKey = "";
            filmTitle.textContent = "Selecciona un video";
            filmTeam.textContent = group.name;
            filmDescription.textContent = "Selecciona un video para ver su descripción.";
            feedback.textContent = "Selecciona un video para habilitar la calificación.";
            return;
        }

        filmTitle.textContent = film.title;
        filmTeam.textContent = film.team;
        filmDescription.textContent = film.description;
        ratingKey = `fuera-de-cuadro-aplausometro-${group.id}-${film.id}`;
        feedback.textContent = "Tu voto se guarda en este dispositivo.";
        try {
            const savedRating = localStorage.getItem(ratingKey);
            const rating = Number(savedRating);
            if (Number.isInteger(rating) && rating >= 1 && rating <= 5) paintRating(rating);
        } catch (error) {
            feedback.textContent = "No fue posible acceder al almacenamiento de este navegador.";
        }
    }

    videoPicker.addEventListener("change", () => {
        const selectedFilm = groupFilms.find((film) => film.id === videoPicker.value);
        if (!selectedFilm) {
            video.removeAttribute("src");
            video.load();
            selectFilm(null);
            try {
                localStorage.removeItem(videoKey);
            } catch (error) {
                feedback.textContent = "No se pudo borrar el video seleccionado de este dispositivo.";
            }
            return;
        }

        setVideo(video, selectedFilm);
        selectFilm(selectedFilm);
        try {
            localStorage.setItem(videoKey, selectedFilm.id);
        } catch (error) {
            feedback.textContent = "El video se cargó, pero no se pudo guardar la selección en este dispositivo.";
        }
    });

    try {
        const savedVideo = localStorage.getItem(videoKey);
        if (groupFilms.some((film) => film.id === savedVideo)) {
            videoPicker.value = savedVideo;
            const savedFilm = groupFilms.find((film) => film.id === savedVideo);
            setVideo(video, savedFilm);
            selectFilm(savedFilm);
        } else {
            selectFilm(null);
        }
    } catch (error) {
        selectFilm(null);
        feedback.textContent = "No fue posible acceder al almacenamiento de este navegador.";
    }

    starButtons.forEach((button) => {
        button.addEventListener("click", () => {
            if (!activeFilm) return;
            const rating = Number(button.dataset.rating);
            try {
                localStorage.setItem(ratingKey, String(rating));
                paintRating(rating);
            } catch (error) {
                feedback.textContent = "No se pudo guardar tu aplauso en este dispositivo.";
            }
        });
    });
}

initNavigationScroll();
initCarousel();
initVoting();
initGroupPage();
