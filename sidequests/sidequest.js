const filterButtons = document.querySelectorAll('#filters [data-filter]');
const sidequests = document.querySelectorAll('.sidequest');

filterButtons.forEach(button => {
    button.setAttribute('aria-pressed', 'false');

    button.addEventListener('click', () => {
        const selectedCategory = button.dataset.filter;

        sidequests.forEach(card => {
            const categories = card.dataset.category.split(',').map(category => category.trim());
            const matches = selectedCategory === 'all' || categories.includes(selectedCategory);
            card.classList.toggle('is-visible', matches);
        });

        filterButtons.forEach(filterButton => {
            filterButton.setAttribute('aria-pressed', String(filterButton === button));
        });
    });
});
