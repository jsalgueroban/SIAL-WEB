import React,{useEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Button} from '@banasandev/banasan-ui';
import '../../shared/sial-notification-feedback.js';
function PermissionControls(){
 const api=window.SIALNotificationFeedback;
 const [state,setState]=useState(api.getState);
 useEffect(()=>{const update=event=>setState(event.detail);window.addEventListener('sial:notification-permission-change',update);return()=>window.removeEventListener('sial:notification-permission-change',update);},[]);
 const ready=state.permission==='granted'&&state.audioReady;
 return <><Button variant="outlined" disabled={ready&&state.soundEnabled} onClick={()=>void api.enable()}>{ready?'Avisos activados':state.permission==='default'?'Activar avisos y sonido':'Activar sonido'}</Button>{state.audioReady&&<Button variant="outlined" onClick={api.toggleSound}>{state.soundEnabled?'Silenciar sonido':'Activar sonido'}</Button>}{state.permission==='denied'&&<small role="status">El navegador bloquea los avisos externos. Puedes permitirlos desde la configuración del sitio.</small>}</>;
}
window.SIALNotificationPermissionUI={mount:host=>createRoot(host).render(<PermissionControls/>)};
window.SIALNotificationFeedback.mountControls();
