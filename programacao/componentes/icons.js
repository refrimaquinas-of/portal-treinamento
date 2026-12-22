'use strict';
// Shared outlined speaker for the local guide's read-aloud control.
window.PortalIcons={home:'M3 10a2 2 0 0 1 .7-1.5l7-5.8a2 2 0 0 1 2.6 0l7 5.8A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z M9 21V13a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v8',grid:'M4 4h6a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z M14 4h6a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1h-6a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z M4 13h6a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-5a1 1 0 0 1 1-1z M14 13h6a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1h-6a1 1 0 0 1-1-1v-5a1 1 0 0 1 1-1z',user:'M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2 M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8',users:'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M22 21v-2a4 4 0 0 0-3-3.87 M16 3.13a4 4 0 0 1 0 7.75',chevron:'M9 6l6 6-6 6',arrow:'M5 12h14 M13 6l6 6-6 6',plus:'M12 5v14 M5 12h14',search:'M21 21l-4.35-4.35 M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z',bell:'M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9 M10.3 21a1.94 1.94 0 0 0 3.4 0',calendar:'M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z M16 2v4 M8 2v4 M3 10h18',check:'M5 12.5l4.2 4.2L19 7',clock:'M12 7v5l3 2 M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z',file:'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2v6h6 M8 13h8 M8 17h5',folder:'M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',message:'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z M8 9h8 M8 13h5',settings:'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1.08-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1.08 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.08a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.08a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z',lock:'M5 11h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2z M7 11V7a5 5 0 0 1 10 0v4',info:'M12 16v-4 M12 8h.01 M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z',menu:'M4 6h16 M4 12h16 M4 18h16',close:'M18 6L6 18 M6 6l12 12',upload:'M12 3v12 M7 8l5-5 5 5 M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2',download:'M12 3v12 M7 11l5 5 5-5 M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2',heart:'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8',box:'M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z M3.3 7L12 12l8.7-5 M12 22V12',wallet:'M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-2 M3 7h16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2 M16 12h5v4h-5a2 2 0 0 1 0-4z',megaphone:'M3 11l16-6v14L3 13v-2z M8 14.5l1.5 5.5H6.5L5 14',back:'M19 12H5 M12 19l-7-7 7-7',up:'M18 15l-6-6-6 6',down:'M6 9l6 6 6-6',eye:'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z'};
window.portalIcon=name=>`<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="${window.PortalIcons[name]||window.PortalIcons.file}"/></svg>`;

Object.assign(window.PortalIcons,{star:'M12 3l2.7 5.5 6.1.9-4.4 4.3 1 6.1L12 16.9l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z',help:'M9.1 9a3 3 0 0 1 5.8 1c0 2-3 2-3 4 M12 17h.01 M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z'});

Object.assign(window.PortalIcons,{image:'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z M8.5 10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z M21 15l-5-5L5 21'});

Object.assign(window.PortalIcons,{'trend-up':'M22 7l-8.5 8.5-5-5L2 17 M16 7h6v6'});

Object.assign(window.PortalIcons,{pencil:'M17 3a2.83 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z M15 5l4 4',camera:'M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z M12 16a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z'});
Object.assign(window.PortalIcons,{volume:'M11 5L6 9H2v6h4l5 4z M15.5 8.5a5 5 0 0 1 0 7 M19 5a9.5 9.5 0 0 1 0 14'});

Object.assign(window.PortalIcons,{car:'M5 17H3v-5l2.5-6h13L21 12v5h-2 M5 12h14 M7 17a2 2 0 1 1-4 0 M19 17a2 2 0 1 1-4 0 M7 14h.01 M17 14h.01',store:'M3 9l1.8-5h14.4L21 9 M3 9v2.5a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0V9 M5 14.5V21h14v-6.5 M10 21v-5h4v5',monitor:'M4 3h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z M8 21h8 M12 17v4'});

// Ícones vetoriais próprios para os setores, sem alteração da marca.
Object.assign(window.PortalIcons,{cart:'M3 3h2l2.6 11h10.8l2-8H6.5 M9 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2z M18 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2z',stack:'M2 7l10-4 10 4-10 4z M2 12l10 4 10-4 M2 17l10 4 10-4',inbox:'M22 12h-6l-2 3h-4l-2-3H2 M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z M12 4v6 M9.5 7.5L12 10l2.5-2.5',seal:'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2v6h6 M12 16a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z M10.5 16v3l1.5-1 1.5 1v-3',calculator:'M6 2h12a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z M8 6h8v3H8z M8 13h.01 M12 13h.01 M16 13h.01 M8 17h.01 M12 17h.01 M16 16v3',briefcase:'M4 7h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2z M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2 M2 13h20 M10 13v2h4v-2',orgchart:'M9 3h6v4H9z M12 7v4 M5 11h14 M5 11v4 M12 11v4 M19 11v4 M2 15h6v5H2z M9 15h6v5H9z M16 15h6v5h-6z',return:'M9 14L4 9l5-5 M4 9h10.5a5.5 5.5 0 0 1 0 11H11'});
window.PortalDepartmentIcons={marketing:'megaphone',compras:'cart',financeiro:'wallet',comercial:'store',estoque:'stack',entrada:'inbox',recebimento:'inbox',fiscal:'seal',contabilidade:'calculator',diretoria:'briefcase',gestao:'orgchart',gestao_geral:'orgchart',logistica:'truck',garantia:'return',rh:'users','processos-padrao':'settings',processos:'settings',seguranca_eletronica:'camera','melhoria-continua':'trend-up'};

Object.assign(window.PortalIcons,{truck:'M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2 M15 18H9 M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14 M7 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4z M17 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4z'});

// Controles de recorte e reprodução, no mesmo traço dos ícones do portal.
Object.assign(window.PortalIcons,{refresh:'M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8 M3 3v5h5 M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16 M16 16h5v5',play:'M6 4l14 8-14 8z',pause:'M6 4h4v16H6z M14 4h4v16h-4z'});

// Ações de atendimento no mesmo traço dos controles do Portal.
Object.assign(window.PortalIcons,{
 more:'M5 11a1 1 0 1 0 .001 0 M12 11a1 1 0 1 0 .001 0 M19 11a1 1 0 1 0 .001 0',
 pin:'M15 3l6 6-2 2-2-1-4 4v4l-7-7h4l4-4-1-2 2-2z M9 15l-6 6',
 archive:'M3 4h18v4H3z M5 8v12h14V8 M10 12h4',
 silent:'M3 3l18 18 M5 8l-1 7-1 2h13 M19 14l-1-5a6 6 0 0 0-9-5 M10 20a2 2 0 0 0 4 0',
 reply:'M9 5l-7 7 7 7v-4c6-1 9 0 13 4-1-7-5-10-13-10z',
 send:'M3 4l18 8-18 8 3-8-3-8z M6 12h15',
 clip:'M9 13l6-6a2 2 0 0 1 3 3l-8 8a4 4 0 0 1-6-6l9-9a6 6 0 0 1 8 9L11 22',
 copy:'M9 9h11v12H9z M15 5V3H4v12h1',
 bin:'M3 6h18 M9 6V3h6v3 M6 6l1 15h10l1-15 M10 10v7 M14 10v7',
 label:'M4 4h8l9 9-8 8-9-9z M8 8h.1',
 forward:'M14 5l7 7-7 7v-4c-6-1-9 0-12 4 1-7 5-10 12-10z',
 smile:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M8 14a5 5 0 0 0 8 0 M9 9h.15 M15 9h.15',
 envelope:'M3 5h18v14H3z M3 6l9 7 9-7',
 chain:'M10 13a4 4 0 0 0 6 0l4-4a4 4 0 0 0-6-6l-2 2 M14 11a4 4 0 0 0-6 0l-4 4a4 4 0 1 0 6 6l2-2',
 chatQuestion:'M3 5h18v13H9l-5 4v-4H3z M10 10a2 2 0 1 1 3 1.7c-.7.2-1 .8-1 1.3 M12 15h.1'
});

Object.assign(window.PortalIcons,{
 like:'M2 11h4v10H2z M6 11l6-9c3 0 3 3 1 7h7a2 2 0 0 1 2 2l-2 8a2 2 0 0 1-2 2H9l-3-1',
 laugh:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M7 13h10a5 5 0 0 1-10 0 M7 10l2-2 1 2 M14 10l1-2 2 2',
 surprise:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M8 9h.3 M16 9h.3 M10 15a2 2.8 0 1 0 4 0 2 2.8 0 0 0-4 0',
 sad:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M7 17q5-7 10 0 M8 9h.3 M16 9h.3',
 thanks:'M2 16l4 5 6-4V4a1 1 0 0 0-2 0l-3 8-5 4 M22 16l-4 5-6-4V4a1 1 0 0 1 2 0l3 8 5 4 M4 4l2 2 M20 4l-2 2',
 hidden:'M3 3l18 18 M10 5c6-1 10 4 12 7l-3 4 M14 19c-6 1-10-4-12-7l4-4',
 expand:'M4 9V4h5 M4 15v5h5 M15 4h5v5 M15 20h5v-5',
 ticks:'M2 12l5 5 11-11 M10 15l2 2L23 6'
});