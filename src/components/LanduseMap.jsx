import './LanduseMap.css'

/*
 * 轻量预览版 LanduseMap：
 * - 当前不 import / 渲染完整 hangzhou_space_types.geojson，避免大 GeoJSON 卡顿；
 * - 默认只显示 public/maps/hangzhou_landuse_preview_light.svg；
 * - 后续等数据同学提供简化版 GeoJSON 后，再恢复 SVG + D3 的交互底图。
 */
export default function LanduseMap() {
  return (
    <div className="landuse-preview" aria-label="杭州空间类型地图预览">
      <img
        className="landuse-preview-map"
        src="/maps/hangzhou_landuse_preview_light.svg"
        alt="杭州空间类型地图"
      />
    </div>
  )
}
