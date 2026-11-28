/* Abre o painel lateral (à direita) ao clicar no ícone da extensão ou usar Alt+Shift+R. */
chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch(err => console.error(err));
