#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
scan_stages.py
--------------
Công cụ quét, kiểm duyệt và tổng hợp toàn bộ GameStages / RecipeStages trong KubeJS.
Chức năng:
  1. Quét đệ quy toàn bộ thư mục kubejs/ (server_scripts, startup_scripts...).
  2. Bắt tất cả các khai báo Stage (.stage('...'), player.stages.add('...'), v.v.).
  3. KIỂM DUYỆT NGHIÊM NGẶT (Strict Linter):
     - Tất cả Stage bắt buộc phải tuân theo chuẩn:
       * stage_craft_<mod>_<item>   : Stage mở khóa công thức chế tạo
       * stage_progress_<tên>       : Stage tiến trình / cốt truyện
       * stage_class_<tên>          : Stage nghề nghiệp / hệ phái
     - Không viết hoa, không khoảng trắng, không ký tự đặc biệt ngoài dấu gạch dưới.
  4. CHẶN XUẤT FILE NẾU CÓ LỖI:
     - Nếu phát hiện dù chỉ 1 Stage sai chuẩn, script sẽ DỪNG NGAY LẬP TỨC và KHÔNG xuất file Markdown!
     - Chỉ khi 100% Stage đạt chuẩn mới xuất file danh_sach_stages.md (mặc định ghi đè).

Cách dùng:
  python scan_stages.py
  python scan_stages.py --out nhap/danh_sach_stages.md
"""

import os
import sys
import re
import argparse
from datetime import datetime

# Thiết lập encoding UTF-8 cho Windows console
if sys.platform == 'win32':
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')

CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
# Xác định KUBEJS_DIR
KUBEJS_DIR = os.path.abspath(os.path.join(CURRENT_DIR, '..', '..'))
DEFAULT_OUT_MD = os.path.join(KUBEJS_DIR, 'nhap', 'danh_sach_stages.md')

# Quy chuẩn đặt tên Stage hợp lệ:
# Bắt đầu bằng stage_craft_, stage_progress_, hoặc stage_class_, theo sau là chữ thường a-z, số 0-9, dấu gạch dưới _
VALID_STAGE_REGEX = re.compile(r'^stage_(craft|progress|class)_[a-z0-9_]+$')

# Các Regex tìm kiếm Stage trong code JavaScript
STAGE_PATTERNS = [
    # .stage('tên_stage') hoặc .stage("tên_stage")
    re.compile(r'\.stage\s*\(\s*[\'"]([^\'"]+)[\'"]\s*\)'),
    # setRecipeStage('tên_stage', ...)
    re.compile(r'setRecipeStage\s*\(\s*[\'"]([^\'"]+)[\'"]'),
    # player.stages.add('...') hoặc .has('...') hoặc .remove('...')
    re.compile(r'stages\.(?:add|has|remove|contains)\s*\(\s*[\'"]([^\'"]+)[\'"]\s*\)'),
    # Lệnh gamestage: /gamestage add @p tên_stage
    re.compile(r'gamestage\s+(?:add|remove|check)\s+\S+\s+([a-zA-Z0-9_]+)'),
    # Khai báo Stage dạng chuỗi hợp lệ: 'stage_craft_...'
    re.compile(r'[\'"](stage_(?:craft|progress|class)_[a-z0-9_]+)[\'"]')
]


def scan_file_for_stages(file_path: str) -> list:
    """Quét 1 file JS để tìm tất cả các vị trí xuất hiện stage."""
    results = []
    try:
        with open(file_path, 'r', encoding='utf-8', errors='replace') as f:
            for line_idx, line in enumerate(f, 1):
                clean_line = line.strip()
                # Bỏ qua dòng comment đơn
                if clean_line.startswith('//'):
                    continue
                for pat in STAGE_PATTERNS:
                    for match in pat.finditer(line):
                        stage_name = match.group(1).strip()
                        results.append({
                            'stage': stage_name,
                            'line': line_idx,
                            'content': clean_line[:120]
                        })
    except Exception as e:
        print(f"⚠️ Không thể đọc file: {file_path} ({e})")
    return results


def validate_stage_name(stage_name: str) -> tuple[bool, str]:
    """Kiểm tra tên stage có hợp lệ theo chuẩn nghiêm ngặt hay không."""
    if not stage_name:
        return False, "Tên stage rỗng"
    if ' ' in stage_name:
        return False, "Chứa khoảng trắng (space)"
    if any(c.isupper() for c in stage_name):
        return False, "Chứa ký tự VIẾT HOA (bắt buộc viết thường 100%)"
    if not stage_name.startswith('stage_'):
        return False, "Thiếu tiền tố bắt buộc 'stage_'"
    if not VALID_STAGE_REGEX.match(stage_name):
        return False, "Tiền tố không đúng chuẩn! Phải là 'stage_craft_', 'stage_progress_' hoặc 'stage_class_'"
    return True, "Hợp lệ"


def main():
    parser = argparse.ArgumentParser(
        description="Stage Scanner & Strict Linter",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog=__doc__
    )
    parser.add_argument('-o', '--out', default=DEFAULT_OUT_MD, help="Đường dẫn file Markdown xuất ra")
    args = parser.parse_args()

    print("=" * 70)
    print("🔍 [STAGE LINTER] BẮT ĐẦU QUÉT VÀ KIỂM DUYỆT STAGES TRONG KUBEJS...")
    print(f"📁 Thư mục gốc: {KUBEJS_DIR}")
    print("=" * 70)

    all_found = {} # stage_name -> list of occurrences
    scan_extensions = ['.js', '.ts']

    for root, dirs, files in os.walk(KUBEJS_DIR):
        # Bỏ qua thư mục assets và nhap/logs
        if any(ignored in root for ignored in ['assets', 'node_modules', '.git', 'logs']):
            continue
        for file in files:
            if any(file.endswith(ext) for ext in scan_extensions):
                full_path = os.path.join(root, file)
                rel_path = os.path.relpath(full_path, KUBEJS_DIR).replace('\\', '/')
                findings = scan_file_for_stages(full_path)
                for item in findings:
                    s_name = item['stage']
                    if s_name not in all_found:
                        all_found[s_name] = []
                    all_found[s_name].append({
                        'file': rel_path,
                        'line': item['line'],
                        'content': item['content']
                    })

    total_stages = len(all_found)
    print(f"🔎 Đã tìm thấy tổng cộng: {total_stages} Stage định danh trong toàn bộ mã nguồn.")

    # KIỂM DUYỆT TỪNG STAGE
    invalid_stages = []
    valid_stages = []

    for s_name, occs in all_found.items():
        is_ok, reason = validate_stage_name(s_name)
        if not is_ok:
            invalid_stages.append({
                'stage': s_name,
                'reason': reason,
                'occurrences': occs
            })
        else:
            valid_stages.append({
                'stage': s_name,
                'occurrences': occs
            })

    # NẾU CÓ STAGE SAI CHUẨN -> CHẶN XUẤT FILE NGAY LẬP TỨC
    if invalid_stages:
        print("\n" + "!" * 70)
        print("❌ [LỖI NGHIÊM TRỌNG] PHÁT HIỆN STAGE ĐẶT TÊN SAI QUY CHUẨN!")
        print(f"⛔ ĐÃ CHẶN XUẤT FILE MARKDOWN! BẠN CẦN ĐẶT LẠI TÊN ĐÚNG THÌ MỚI ĐƯỢC XUẤT!")
        print("!" * 70)
        print(f"\nDanh sách {len(invalid_stages)} Stage vi phạm:")
        for idx, inv in enumerate(invalid_stages, 1):
            print(f"\n  {idx}. Stage: '{inv['stage']}'")
            print(f"     ❌ Lý do lỗi : {inv['reason']}")
            print("     📍 Xuất hiện tại:")
            for occ in inv['occurrences']:
                print(f"        - {occ['file']}:{occ['line']}")
        print("\n" + "=" * 70)
        print("💡 QUY CHUẨN ĐÚNG BẮT BUỘC:")
        print("   - stage_craft_<mod>_<tên_món>  (Dành cho công thức chế tạo)")
        print("   - stage_progress_<tên>        (Dành cho tiến trình thế giới)")
        print("   - stage_class_<tên>           (Dành cho hệ phái / nghề nghiệp)")
        print("   - 100% chữ thường, không dấu cách, không ký tự đặc biệt ngoài '_'")
        print("=" * 70)
        sys.exit(1)

    # NẾU 100% HỢP LỆ -> XUẤT BÁO CÁO MARKDOWN
    out_file = os.path.abspath(args.out)
    os.makedirs(os.path.dirname(out_file), exist_ok=True)

    md_lines = [
        "# 📜 Danh Sách Quản Lý GameStages & RecipeStages (KubeJS)",
        f"> **Thời gian quét**: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}  ",
        f"> **Trạng thái kiểm duyệt**: ✅ **100% HỢP LỆ (Không có lỗi đặt tên)**  ",
        f"> **Tổng số Stage**: `{total_stages}` Stage độc bản  ",
        "",
        "---",
        "",
        "## 1. Phân loại theo Tiền tố (Prefix)",
        "",
    ]

    craft_stages = [s for s in valid_stages if s['stage'].startswith('stage_craft_')]
    progress_stages = [s for s in valid_stages if s['stage'].startswith('stage_progress_')]
    class_stages = [s for s in valid_stages if s['stage'].startswith('stage_class_')]

    md_lines.append(f"- 🔨 **Công thức chế tạo (`stage_craft_`)**: {len(craft_stages)} stages")
    md_lines.append(f"- 🗺️ **Tiến trình thế giới (`stage_progress_`)**: {len(progress_stages)} stages")
    md_lines.append(f"- 🧙 **Hệ phái / Nghề nghiệp (`stage_class_`)**: {len(class_stages)} stages")
    md_lines.append("")
    md_lines.append("---")
    md_lines.append("")
    md_lines.append("## 2. Bảng Thống Kê Chi Tiết Toàn Bộ Stages")
    md_lines.append("")
    md_lines.append("| STT | Tên Stage | Loại Stage | Số lần dùng | File & Dòng xuất hiện |")
    md_lines.append("| :---: | :--- | :---: | :---: | :--- |")

    sorted_stages = sorted(valid_stages, key=lambda x: x['stage'])
    for idx, item in enumerate(sorted_stages, 1):
        s_name = item['stage']
        if s_name.startswith('stage_craft_'):
            cat = "Công thức (Craft)"
        elif s_name.startswith('stage_progress_'):
            cat = "Tiến trình (Progress)"
        elif s_name.startswith('stage_class_'):
            cat = "Hệ phái (Class)"
        else:
            cat = "Khác"

        locs = "<br>".join([f"`{occ['file']}:{occ['line']}`" for occ in item['occurrences']])
        md_lines.append(f"| {idx} | `{s_name}` | {cat} | {len(item['occurrences'])} | {locs} |")

    md_lines.append("")
    md_lines.append("---")
    md_lines.append("*Báo cáo được tạo tự động bởi `scan_stages.py` (KubeJS DevTool)*\n")

    with open(out_file, 'w', encoding='utf-8') as f:
        f.write("\n".join(md_lines))

    print("\n" + "=" * 70)
    print("✅ [KIỂM DUYỆT THÀNH CÔNG] 100% STAGES ĐỀU ĐẠT CHUẨN QUY ĐỊNH!")
    print(f"📄 Đã xuất báo cáo Markdown tại: {out_file}")
    print(f"📊 Tổng số Stage quản lý      : {total_stages}")
    print("=" * 70)


if __name__ == '__main__':
    main()
