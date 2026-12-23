// The public calendar now reads published entries from Google Sheets.
// The private editor is not connected yet. Do not collect or store an admin PIN here.
const status = document.querySelector("#status");
if (status) {
  status.textContent = "Админка ещё подключается к Google Drive и Google Таблицам. Пока редактируй содержимое непосредственно в своей таблице «Лист1».";
}
const loginPanel = document.querySelector("#login-panel");
if (loginPanel) {
  loginPanel.querySelectorAll("input, button").forEach(control => {
    control.disabled = true;
  });
}
