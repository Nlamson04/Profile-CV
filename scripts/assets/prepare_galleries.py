"""Copy only reviewed frames. Never export album photos, letters or recipient data."""
from prepare_assets import ROOT, OUT, ORIGINALS, PROJECTS, project
from PIL import Image
import shutil

BASE = ROOT.parent
gallery = {
    'porsche':('Kiến Trúc Hệ Thống Và Master Prompt Website Điện Ảnh 3D Porsche/docs/qa',
               ['home', 'brake', 'inside', 'variants', 'film0.525']),
    'dark-fantasy':('Drack Fantasy/screenshots/1440x900',
                    ['02-woods','03-cathedral','04-throne','05-abyss','06-dawn','01-02']),
    'aether':('Đài tín hiệu cuối cùng/test-results/film-desktop-*',
              ['scene-3','scene-4']),
    'pho':('Ngọn Đèn Cuối Cùng/test-results/film-desktop-*',
           ['scene-0','scene-3','scene-6','scene-8','scene-10','scene-12']),
    'christmas':('Three.js Scroll Worlds + GSAP/screenshots/1440x900',
                 ['gift','christmas-magic','symbols','warmth','christmas-magic-middle'])
}
if __name__=='__main__':
    reports = ROOT / 'local' / 'reports'
    reports.mkdir(parents=True, exist_ok=True)
    (OUT / 'projects').mkdir(parents=True, exist_ok=True)
    rows=['# Bộ ảnh dự án đã đối chiếu mã nguồn','','Nguồn tính từ thư mục Test. Đích tính từ public/assets/projects của CV. Không lấy ảnh cá nhân, album, thư hoặc tên người nhận từ website Giáng sinh.','','|Ảnh nguồn|Pixel gốc|EXIF xoay|WebP|Pixel xuất|Byte|','|---|---|---|---|---|---:|']
    for slug,(source,frames) in gallery.items():
        folder=next(BASE.glob(source))
        files=[folder/(name+'.jpg') for name in frames]
        if slug == 'aether':
            folder = BASE / 'Đài tín hiệu cuối cùng/public/stills'
            files.append(folder / 'day-sau.webp')
            for name in ['mat-bien','tang-nuoc','buong-phat','hoi-am']:
                shutil.copyfile(folder / (name+'.webp'), OUT / 'projects' / ('scene-'+name+'.webp'))
        if slug == 'pho':
            files.append(BASE / 'Ngọn Đèn Cuối Cùng/public/stills/khu-vuon.webp')
        for file,name in PROJECTS.items():
            if name==slug+'-01': files.insert(0,ORIGINALS/'projects'/file)
        for i,path in enumerate(files,1):
            dest=f'{slug}-{i:02d}'
            project(path,dest)
            out=OUT/'projects'/(dest+'.webp')
            with Image.open(path) as im, Image.open(out) as final:
                rows.append(f'|{path.relative_to(BASE).as_posix()}|{im.width} × {im.height}|{im.getexif().get(274,"—")}|[{out.name}](../../public/assets/projects/{out.name})|{final.width} × {final.height}|{out.stat().st_size:,}|')
    (reports / 'galleries.md').write_text('\n'.join(rows),encoding='utf-8')
