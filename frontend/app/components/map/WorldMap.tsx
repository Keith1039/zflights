import {MapContainer, TileLayer, Marker, Popup} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import type {MarkerLocation} from "~/models/MarkerLocation";
import type {DealGroup} from "~/models/DealGroup";
import CustomPopup from "~/components/map/CustomPopup";
import MarkerClusterGroup from "react-leaflet-cluster";
import 'react-leaflet-cluster/dist/assets/MarkerCluster.css'
import 'react-leaflet-cluster/dist/assets/MarkerCluster.Default.css'
import "./leaflet"
import L from "leaflet";
import {useOutlet, useOutletContext} from "react-router";
import {useAuth, userContext} from "~/auth/auth";
import type {User} from "~/models/user";
import type {Deal} from "~/models/Deal";
import {useState} from "react";
import Overlay from "~/components/popup/Overlay";
import AirportWarning from "~/components/popup/AirportWarning";

type MarkerData = {
    user: User;
    clusterMap: Map<string, Map<string, MarkerLocation>>
    dealMap: Map<string, DealGroup>
}

const maxBounds = L.latLngBounds(
    L.latLng(-80, -180),
    L.latLng(80, 180)
);

export default function WorldMap({user, clusterMap, dealMap}: MarkerData){
    const [problemDeal, setProblemDeal] = useState<Deal | null>(null)
    console.log(user)
    const isProblemDeal = (deal: Deal): boolean => {
        return !user.relevant_airports.includes(deal.departure_airport_code)
    }
    const setOnlyProblemDeal = (deal: Deal): void => {
        if (isProblemDeal(deal)) {
            setProblemDeal(deal)
        }
    }

    const close = () => {
        setProblemDeal(null)
    }
    return (
        <MapContainer
            style={{height: "100%"}}
            center={[20, 0]}
            zoom={2}
            maxZoom={20}
            minZoom={2}
            maxBounds={maxBounds}
            maxBoundsViscosity={1.0}
            scrollWheelZoom={true}>
            <TileLayer
                attribution='&copy; <a href="https://stadiamaps.com/attribution/" target="_blank">Stadia Maps</a> &copy; <a href="https://openmaptiles.org/" target="_blank">OpenMapTiles</a> &copy; <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a>'
                url="https://tiles.stadiamaps.com/tiles/alidade_smooth_dark/{z}/{x}/{y}{r}.png"
            />
            {[...clusterMap].map(([, cityMarkers]) => (
                <MarkerClusterGroup
                    chunkedLoading
                >
                    {[...cityMarkers].map(([city, markerData]) => (
                        <Marker position={{lat: markerData.lat, lng: markerData.lng}}>
                            <Popup minWidth={450} maxHeight={300}>
                                <CustomPopup
                                    deals={dealMap.get(city)!!.deals}
                                    isProblemDeal={isProblemDeal}
                                    setProblemDeal={setOnlyProblemDeal}
                                />
                            </Popup>
                        </Marker>
                    ))}
                </MarkerClusterGroup>
            ))}
            { problemDeal &&  <>
                <Overlay>
                    <AirportWarning
                        userAirports={user.relevant_airports}
                        deal={problemDeal}
                        close={close}
                    />
                </Overlay>
            </>
            }
        </MapContainer>
    )
}
