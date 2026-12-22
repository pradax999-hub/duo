import { ReservationPage } from '@/components/pages/ReservationPage'
import { page } from '@/app/site'

export const metadata = page('Reservation', 'Book a table at Mlýnec online, by phone or by email. What to know before you come: dress, allergies, children, dogs and groups.', '/reservation')
export default function Page() { return <ReservationPage /> }
