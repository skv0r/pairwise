import PlacesGallery from "./_components/PlacesGallery";
import styles from "./gallery.module.css";

const GalleryPage = () => {
    return (
        <main className={`${styles.gallery} container`}>
            <h1 className={styles.gallery__title}>Галерея площадок</h1>
            <p className={styles.gallery__lead}>
                Выберите карточку или метку на карте, чтобы открыть площадку.
            </p>
            <PlacesGallery />
        </main>
    );
};

export default GalleryPage;
