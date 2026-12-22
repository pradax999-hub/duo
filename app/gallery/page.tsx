import { GalleryPage } from '@/components/pages/GalleryPage'
import { page } from '@/app/site'

export const metadata = page('Gallery', 'The dining room, the kitchen and the plates of Restaurant Mlýnec, Prague.', '/gallery')
export default function Page() { return <GalleryPage /> }
