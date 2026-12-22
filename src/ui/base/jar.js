/** @file The words of the light jars, for the shelf and for the card that earns one. */

import { registerMessages, t } from '../../i18n/index.js';
import messages from './messages-jar.js';

registerMessages('jar', messages);

/** What the jar of this clever moment was for. @param {string} feat a name from core/feats.js */
export const jarFor = (feat) => t(`jar.for.${feat}`);
export const jarTitle = () => t('jar.title');
