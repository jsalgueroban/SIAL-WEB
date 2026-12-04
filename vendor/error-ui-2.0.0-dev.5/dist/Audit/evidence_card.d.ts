import { EvidenceViewerItem } from './audit.type';
export interface EvidenceCardProps {
    item: EvidenceViewerItem;
    onOpen: (key: string) => void;
    sizing?: "fixed" | "natural";
}
export declare function EvidenceCard({ item, onOpen, sizing, }: EvidenceCardProps): import("react/jsx-runtime").JSX.Element;
