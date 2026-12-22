import { MenuPage } from '@/components/pages/MenuPage'
import { page } from '@/app/site'

export const metadata = page('Menu', 'The à la carte and set menus of Restaurant Mlýnec in Prague, with prices in crowns and euros: smoked veal tartare, kulajda, pike perch, veal à la schnitzel, steaks and desserts.', '/menu')
export default function Page() { return <MenuPage /> }
