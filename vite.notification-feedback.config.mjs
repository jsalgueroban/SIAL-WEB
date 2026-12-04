import {resolve} from 'node:path';
import base from './vite.error-tracking.config.mjs';
export default {...base,build:{...base.build,lib:{entry:resolve('src/web/notification-permission-controls.jsx'),name:'SIALNotificationPermissions',formats:['iife'],fileName:()=> 'notification-feedback.js',cssFileName:'notification-feedback'}}};
