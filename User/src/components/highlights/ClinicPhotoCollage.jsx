export default function ClinicPhotoCollage({ images, title }) {
  const visibleImages = images.slice(0, 5);
  const layoutCount = Math.min(visibleImages.length, 5);

  return (
    <span className={`highlight-collage highlight-collage--${layoutCount}`}>
      {visibleImages.map((image, index) => (
        <span className="highlight-collage-cell" key={`${image.url}-${index}`}>
          <img
            src={image.url}
            alt={image.altText || `${title} photo ${index + 1}`}
            loading="lazy"
          />
          {index === 4 && images.length > 5 && (
            <span className="highlight-collage-more">+{images.length - 5}</span>
          )}
        </span>
      ))}
    </span>
  );
}
