const tabs = Array.from(document.querySelectorAll('[role="tab"]'));

const tracks = [
	{ id: 1, title: "The Last Of The Real Ones", artist: "Fall Out Boy", file: "Fall Out Boy - The Last Of The Real Ones.mp3", notes: "So this song has been one of my love songs for years. ive attached it to a lot of people, but for you it just sticks. You really are one of the few people in this world that are real. You are a genuine person who cares about the people around you. You are a real person who has problems sure, but everyone does. Those problems shape you and teach you lessons. I am so glad ive been here to witness some of those changes.", cover: "../assets/fall-out-boy-mania.jpg" },
	{ id: 2, title: "2 Bed, 2 Bath (and a Ghost)", artist: "Bug Hunter", file: "Bug Hunter - 2 Bed, 2 Bath (and a Ghost).mp3", notes: "This song is honestly so cute. I chose this cause like, i so would do this. If i die first im coming back and taking you with me. i dont like, actually mean id kill you, like of course not. But i do love you a lot. I also like the beginning cause it really does show how much the main charecter loved his wife, and his grief is just his love persisting. I know one day, one of us will go first. But i find it comforting that even when that happens, the one who stays will grieve, and love and live even without the other. We will always be with each other, even if we arent physically there.", cover: "../assets/bug-hunter-2-bed-2-bath.jpg" },
	{ id: 3, title: "Wish You Were Here", artist: "Pink Floyd", file: "Pink Floyd - Wish You Were Here.mp3", notes: "this song is self explannitory. Whenever your not here, i always wish you were. I love having you around and just sharing my life with you. And like you also introduced me to pink floyd so i gotta give you credits for this one.I will say tho, im shit at anaylzing pink floyd lyrics. That shit flys over my head half the time.", cover: "../assets/pink-floyd-wish-you-were-here.jpg" },
	{ id: 4, title: "Picture You", artist: "Chappell Roan", file: "Chappell Roan - Picture You.mp3", notes: "self explanitory. Your really hot and i love you. This song is just how those two interact. When i picture you in mind, your just as beautiful as you are in real life. Your goregous. Everything from your beautiful hair and pretty smile, to your really pretty boobs and waist, to your hip dips, to your pretty legs.", cover: "../assets/chappell-roan-midwest-princess.jpg" },
	{ id: 6, title: "No.1 Fangirl", artist: "JiJi, jomm", file: "JiJi, jomm - No.1 Fangirl.mp3", notes: "This song is just so cute and i am u number one fangirl fr fr. I obsesses over fictional charecters a lot (no shit sherlock) so i get merch and make art of them and listen to music based off them. I find it really funny that i do the same shit for you. Like if i could i would buy abby merch. I love drawing you and i love the simps playlist. I litterally still become a giddy fucking twirling my hair and kicking my feet fangirl when you text me. I love you so much.", cover: "../assets/jiji-no1-fangirl.jpg" },
	{ id: 7, title: "Secrets",
		artist: "OneRepublic", 
		file: "OneRepublic - Secrets.mp3", 
		notes:"This song. This song is a lot. You know my lying problem. This song is a good description of how that shows up with you. I just feel free around you. Like i dont have to pretend about anything. You make me wanna tell you everything, my sketches i made that day, what i ate, who i yapped to, and yes, also all of my secrets. I wanna tell you everything. I wanna be there for everything.Im trying to get better with it, and you help me so much. You make me comfortable enough to admit my mistakes. Thank you for that.",
		cover:"../assets/onerepublic-waking-up.jpg"
	},
	{ id: 8, title: "Ghost Stories", artist: "The Narcissist Cookbook", file: "The Narcissist Cookbook - Ghost Stories.mp3", notes: "This song just reminds me of how we are and how we have grown. Its a song really about someone slowly becoming a better and more actualized person because of their partner. I have learned so much from you, and i know you have learned from me. This song just reminds me of how good we are for each other, and how much you widen my world view. You make me so much more of a developed person and i love you for it.", cover: "../assets/narcissist-cookbook-eden-disorder.jpg" },
];

const searchInput = document.getElementById("search");
const musicList = document.getElementById("musicList");
const crateSearchInput = document.getElementById("crateSearch");
const crateList = document.getElementById("crateList");
const nowPlayingStatus = document.getElementById("nowPlayingStatus");
const nowPlayingTitle = document.getElementById("nowPlayingTitle");
const nowPlayingArtist = document.getElementById("nowPlayingArtist");
const nowPlayingAnnotation = document.getElementById("nowPlayingAnnotation");
const nowPlayingPrevious = document.getElementById("nowPlayingPrevious");
const nowPlayingToggle = document.getElementById("nowPlayingToggle");
const nowPlayingNext = document.getElementById("nowPlayingNext");
let activeAudio = null;

nowPlayingToggle.addEventListener("click", () => {
	if (!activeAudio) return;

	if (activeAudio.paused || activeAudio.ended) {
		if (activeAudio.ended) activeAudio.currentTime = 0;
		activeAudio.play().catch(() => {
			nowPlayingStatus.textContent = "Unable to play";
		});
	} else {
		activeAudio.pause();
	}
});

function skipToTrack(direction) {
	if (!activeAudio) return;

	const list = activeAudio.closest(".music-list");
	if (!list) return;

	const players = Array.from(list.querySelectorAll("audio"));
	const currentIndex = players.indexOf(activeAudio);
	if (currentIndex === -1 || players.length === 0) return;

	const nextIndex =
		(currentIndex + direction + players.length) % players.length;

	players[nextIndex].play().catch(() => {});
}

nowPlayingPrevious.addEventListener("click", () => skipToTrack(-1));
nowPlayingNext.addEventListener("click", () => skipToTrack(1));

function createMusicPlayer(track) {
	const cover = document.createElement("div");
	cover.className = "music-player";

	const albumart = document.createElement("img");
	albumart.className = "track-cover";
	albumart.src = track.cover || "../assets/Record.jpg";
	albumart.alt = `${track.title} cover`;
	albumart.onerror = () => {
		albumart.onerror = null;
		albumart.src = "../assets/Record.jpg";
	};

	const disc = document.createElement("img");
	disc.className = "disc";
	disc.src = "../assets/vinyl.png";
	disc.alt = "Vinyl record";

	cover.append(albumart, disc);
	return cover;
}

function syncDiscPlayback(audio, cover) {
	const updatePlayback = () => {
		cover.classList.toggle("is-playing", !audio.paused && !audio.ended);
	};

	for (const eventName of ["play", "pause", "ended"]) {
		audio.addEventListener(eventName, updatePlayback);
	}
}

function syncNowPlaying(audio, track, includeAnnotation = false) {
	const updateNowPlaying = (status) => {
		activeAudio = audio;
		nowPlayingStatus.textContent = status;
		nowPlayingToggle.textContent = status === "Playing" ? "Pause" : "Play";
		nowPlayingToggle.disabled = false;
		nowPlayingPrevious.disabled = false;
		nowPlayingNext.disabled = false;
		nowPlayingTitle.textContent = track.title;
		nowPlayingArtist.textContent = track.artist;
		nowPlayingArtist.hidden = !track.artist;
		nowPlayingAnnotation.textContent = includeAnnotation
			? `Annotation: ${track.notes || "No annotation available."}`
			: "";
		nowPlayingAnnotation.hidden = !includeAnnotation;
	};

	audio.addEventListener("play", () => {
		updateNowPlaying("Playing");
		for (const otherAudio of document.querySelectorAll("audio")) {
			if (otherAudio !== audio) otherAudio.pause();
		}
	});
	audio.addEventListener("pause", () => {
		if (activeAudio === audio) updateNowPlaying("Paused");
	});
	audio.addEventListener("ended", () => {
		if (activeAudio === audio) updateNowPlaying("Finished");
	});
}

function setupPlaybackControls(listId) {
	const list = document.getElementById(listId);
	const controls = document.querySelector(`[data-playback-controls="${listId}"]`);
	const modes = { shuffle: false, continuous: false, loop: false };

	controls.addEventListener("click", (event) => {
		const button = event.target.closest("button[data-mode]");
		if (!button) return;

		const mode = button.dataset.mode;
		modes[mode] = !modes[mode];
		button.setAttribute("aria-pressed", String(modes[mode]));
	});

	list.addEventListener("ended", (event) => {
		if (!modes.continuous || !(event.target instanceof HTMLAudioElement)) return;

		const players = Array.from(list.querySelectorAll("audio"));
		const currentIndex = players.indexOf(event.target);
		if (currentIndex === -1 || players.length < 2) return;

		let nextIndex;
		if (modes.shuffle) {
			const candidates = players.filter((player) => player !== event.target);
			nextIndex = players.indexOf(candidates[Math.floor(Math.random() * candidates.length)]);
		} else if (currentIndex < players.length - 1) {
			nextIndex = currentIndex + 1;
		} else if (modes.loop) {
			nextIndex = 0;
		} else {
			return;
		}

		players[nextIndex].play().catch(() => {});
	}, true);
}

function renderTracks(items) {
	musicList.replaceChildren();

	if (items.length === 0) {
		const message = document.createElement("p");
		message.textContent = "No matching tracks found.";
		musicList.appendChild(message);
		return;
	}

	for (const track of items) {
		const card = document.createElement("div");
		card.className = "track-card";

		const title = document.createElement("h3");
		title.textContent = track.title;

		const artist = document.createElement("p");
		artist.textContent = track.artist;

		const cover = createMusicPlayer(track);

		const audio = document.createElement("audio");
		audio.controls = true;
		audio.src = `Music/annotationplaylist/${encodeURIComponent(track.file)}`;
		syncDiscPlayback(audio, cover);
		syncNowPlaying(audio, track, true);

		const notes = document.createElement("p");
		notes.className = "track-notes";
		notes.textContent = `Notes: ${track.notes || "NO NOTES ;-;"}`;
		
		card.append(cover, title, artist, audio, notes);
		musicList.appendChild(card);
	}
}

function renderCrates(items) {
	crateList.replaceChildren();

	if (items.length === 0) {
		const message = document.createElement("p");
		message.textContent = "No matching records found.";
		crateList.appendChild(message);
		return;
	}

	for (const track of items) {
		const card = document.createElement("div");
		card.className = "track-card";

		const title = document.createElement("h3");
		title.textContent = track.title;

		const artist = document.createElement("p");
		artist.textContent = track.artist;

		const album = document.createElement("p");
		album.className = "track-album";
		album.textContent = track.album ? `Album: ${track.album}` : "Album information unavailable";

		const cover = createMusicPlayer(track);
		const audio = document.createElement("audio");
		audio.controls = true;
		audio.preload = "none";
		audio.src = `Music/playlist/${encodeURIComponent(track.audioFile || track.file)}`;
		syncDiscPlayback(audio, cover);
		syncNowPlaying(audio, track);

		card.append(cover, title, artist, album, audio);
		crateList.appendChild(card);
	}
}

let crateTracks = [];

async function loadCrateTracks() {
	try {
		const [playlistResponse, artworkResponse] = await Promise.all([
			fetch("playlist.json"),
			fetch("playlist-artwork.json"),
		]);
		if (!playlistResponse.ok || !artworkResponse.ok) {
			throw new Error("Playlist data could not be loaded.");
		}

		const [files, artwork] = await Promise.all([
			playlistResponse.json(),
			artworkResponse.json(),
		]);
		crateTracks = files.map((file) => {
			const segments = file.replace(/\.mp3$/i, "").split(" - ");
			const artist = segments.pop();
			const trackArtwork = artwork.tracks[file] || {};
			return {
				file,
				title: segments.join(" - "),
				artist,
				audioFile: trackArtwork.file,
				album: trackArtwork.album,
				cover: trackArtwork.cover,
			};
		});
		renderCrates(crateTracks);
	} catch {
		crateList.textContent = "The record crates could not be loaded.";
	}
}

searchInput.addEventListener("input", () => {
	const query = searchInput.value.trim().toLowerCase();
	const filteredTracks = tracks.filter((track) =>
		`${track.title} ${track.artist}`.toLowerCase().includes(query)
	);

	renderTracks(filteredTracks);
});

crateSearchInput.addEventListener("input", () => {
	const query = crateSearchInput.value.trim().toLowerCase();
	const filteredTracks = crateTracks.filter((track) =>
		`${track.title} ${track.artist}`.toLowerCase().includes(query)
	);

	renderCrates(filteredTracks);
});

renderTracks(tracks);
loadCrateTracks();
setupPlaybackControls("musicList");
setupPlaybackControls("crateList");

function activateTab(tab) {
	for (const currentTab of tabs) {
		const isActive = currentTab === tab;
		currentTab.setAttribute("aria-selected", String(isActive));
		currentTab.tabIndex = isActive ? 0 : -1;

		const panel = document.getElementById(currentTab.getAttribute("aria-controls"));
		panel.hidden = !isActive;
	}
}

for (const tab of tabs) {
	tab.addEventListener("click", () => activateTab(tab));
	tab.addEventListener("keydown", (event) => {
		if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;

		event.preventDefault();
		const direction = event.key === "ArrowRight" ? 1 : -1;
		const nextIndex = (tabs.indexOf(tab) + direction + tabs.length) % tabs.length;
		tabs[nextIndex].focus();
		activateTab(tabs[nextIndex]);
	});
}
