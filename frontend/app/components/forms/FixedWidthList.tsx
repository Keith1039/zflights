import React from "react";
import { List, type RowComponentProps } from "react-window";
import type {GroupBase, MenuListProps} from "react-select";
import type {Option} from "~/models/Option";

const ITEM_HEIGHT = 36;

type RowProps = { items: React.ReactNode[] };

const Row = ({ index, style, items }: RowComponentProps<RowProps>) => (
    <div style={style}>{items[index]}</div>
);

export const FixedWidthList = ({
                      children,
                      maxHeight,
                  }: MenuListProps<Option, true, GroupBase<Option>>) => {
    const items = React.Children.toArray(children);

    return (
        <List
            style={{ height: Math.min(maxHeight, items.length * ITEM_HEIGHT) }}
            rowCount={items.length}
            rowHeight={ITEM_HEIGHT}
            rowComponent={Row}
            rowProps={{ items }}
        />
    );
};
