import { setupI18n } from '@lingui/core';
import { defineMessage } from '@lingui/macro';
import { messages } from './locales/en/messages';

test('renders the new network settings label rather than its translation ID', () => {
	const i18n = setupI18n({ locale: 'en', messages: { en: messages } });
	expect(i18n._(defineMessage({ message: 'Default hostname or IP address' }))).toBe('Default hostname or IP address');
});
