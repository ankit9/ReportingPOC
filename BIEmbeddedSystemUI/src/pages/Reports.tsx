import PowerBIEmbed from "@/components/PowerBIEmbed";
import { useParams } from "react-router-dom";

function Reports() {
    const { reportId, navId } = useParams<{ reportId?: string, navId?: string }>();
    // Handle the case where reportId is undefined
    if (!reportId) {
        return <div>Error: Report ID is missing.</div>; // or handle it as needed
    }
    // Provide a default value for navId if it's undefined
    return (

        <div>
            {/* <PowerBIEmbed reportId="3e9c1e95-c79a-4cea-9c8a-b4cc08f6c6ce" /> */}
            <PowerBIEmbed reportId={reportId} navId={navId ?? ""} />
        </div>

    );
}

export default Reports;