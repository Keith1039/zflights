import React from "react";

type Props = {
    children: React.ReactNode,
}

export default function Overlay({ children }: Props) {
    return (
        <div className={`flex absolute justify-center items-center top-0 left-0 w-full h-full bg-black/75 z-999`}>
            <div className="z-1000">
                {children}
            </div>
        </div>
    )
}