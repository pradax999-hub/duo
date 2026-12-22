import { ContactPage } from '@/components/pages/ContactPage'
import { page } from '@/app/site'

export const metadata = page('Find us', 'Novotného lávka 9, Prague 1. Opening hours, map, tram stop, phone and email of Restaurant Mlýnec.', '/contact')
export default function Page() { return <ContactPage /> }
