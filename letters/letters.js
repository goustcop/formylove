document.querySelectorAll("[data-dialog]").forEach((button) => {
	button.addEventListener("click", () => {
		document.getElementById(button.dataset.dialog).showModal();
	});
});

document.querySelectorAll("[data-close-dialog]").forEach((button) => {
	button.addEventListener("click", () => {
		button.closest("dialog").close();
	});
});
