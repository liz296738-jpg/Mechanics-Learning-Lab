const select = document.querySelector("select");
const articles = document.querySelectorAll("article");
const modal = document.querySelector("dialog");
const prevButton = document.getElementById("prev");
const nextButton = document.getElementById("next");
function show(index) {
  select.selectedIndex = index;
  articles.forEach((article, i) => {
    article.hidden = i !== index;
  });
  prevButton.disabled = index === 0;
  nextButton.disabled = index === articles.length - 1;
  window.scrollTo(0, 0);
}
select.onchange = () => show(select.selectedIndex);
prevButton.onclick = () => show(select.selectedIndex - 1);
nextButton.onclick = () => show(select.selectedIndex + 1);
document.querySelectorAll(".scan").forEach((button) => {
  button.onclick = () => {
    const img = modal.querySelector("img");
    img.src = button.firstElementChild.src;
    img.alt = button.firstElementChild.alt;
    modal.showModal();
    modal.querySelector("div").scrollTo(0, 0);
  };
});
document.getElementById("back").onclick = () => modal.close();
show(initial);
