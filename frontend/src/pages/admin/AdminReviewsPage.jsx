import AdminLayout from "../../components/admin/AdminLayout";
import ReviewsSection from "./ReviewsSection";
import { Helmet } from "react-helmet-async";

const AdminReviewsPage = () => {
    return (
        <AdminLayout>
            <Helmet>
                <title>Reviews Management | Admin</title>
            </Helmet>
            <div className="admin-container">
                <ReviewsSection />
            </div>
        </AdminLayout>
    );
};

export default AdminReviewsPage;
