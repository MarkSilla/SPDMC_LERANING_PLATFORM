export default function ClinicPhotoCollage({ images, title }) {
  const visibleImages = images.slice(0, 5);
  const layoutCount = Math.min(visibleImages.length, 5);
  const layouts = [
    [],
    ["col-span-6 row-span-2"],
    ["col-span-3 row-span-2", "col-span-3 row-span-2"],
    ["col-span-3 row-span-2", "col-span-3", "col-span-3"],
    ["col-span-3", "col-span-3", "col-span-3", "col-span-3"],
    ["col-span-3", "col-span-3", "col-span-2", "col-span-2", "col-span-2"],
  ];

  return (
    <span className="grid h-[300px] w-full grid-cols-6 grid-rows-2 gap-[3px] overflow-hidden bg-white max-[760px]:h-[min(76vw,360px)] max-[760px]:min-h-[220px]">
      {visibleImages.map((image, index) => (
        <span className={`relative block min-h-0 min-w-0 overflow-hidden bg-[#eef4ee] ${layouts[layoutCount][index] || ""}`} key={`${image.url}-${index}`}>
          <img
            className={`block size-full object-cover object-center ${layoutCount === 1 ? "bg-[#eef4ee] object-contain" : ""}`}
            src={image.url}
            alt={image.altText || `${title} photo ${index + 1}`}
            loading="lazy"
          />
          {index === 4 && images.length > 5 && (
            <span className="absolute inset-0 grid place-items-center bg-black/60 text-[clamp(24px,4vw,38px)] font-bold text-white">+{images.length - 5}</span>
          )}
        </span>
      ))}
    </span>
  );
}
