import type {Deal} from "~/models/Deal";
import DestinationCard from "~/components/map/DestinationCard";
import {useAuth} from "~/auth/auth";

type Props = {
    deals: Deal[];
    isProblemDeal: (deal: Deal) => boolean;
    setProblemDeal: (deal: Deal) => void;
}
export default function CustomPopup({deals, isProblemDeal, setProblemDeal}: Props) {
    const { user }  = useAuth()
    return (
        <div>
            <ul className="content-center">
                {deals.map((deal) => (
                    <li className="w-full font-bold text-center cursor-pointer">
                        <DestinationCard
                            deal={deal}
                            onClick={isProblemDeal(deal) ? () => setProblemDeal(deal) : undefined}
                        />
                    </li>
                ))}
            </ul>
        </div>
    )
}