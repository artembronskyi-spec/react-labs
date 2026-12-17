// Що показати під час першого рендеру сайту, поки працює middleware
// маршруту чи завантажується код лінивої сторінки.
export default function HydrateFallback() {
  return (
    <p className="page-loading" role="status">
      Завантаження…
    </p>
  )
}
