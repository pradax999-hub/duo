import { AboutPage } from '@/components/pages/AboutPage'
import { page } from '@/app/site'

export const metadata = page('About', 'Mlýnec stands beside Charles Bridge with the Vltava under its windows and an open kitchen. Meet head chef Láďa Vaníček, the team and the private rooms.', '/about')
export default function Page() { return <AboutPage /> }
