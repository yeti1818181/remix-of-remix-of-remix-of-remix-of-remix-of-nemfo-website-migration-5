"""Live regression: first obtain a temporary signed-in test session and grant team access.

Run with --manager to exercise download, autosave and atomic restore, or --member
to verify that a non-manager cannot access backup history or restore data.
All downloads are temporary; no credentials or client data are stored in source.
"""
import argparse
import asyncio
import json
from pathlib import Path

from playwright.async_api import async_playwright
from lovable_playwright_defaults import signed_in_context


async def main(manager):
    root = Path('/tmp/browser/team-worksheet-regression')
    root.mkdir(parents=True, exist_ok=True)
    async with async_playwright() as playwright:
        browser = await playwright.chromium.launch(headless=True)
        context = await signed_in_context(browser)
        page = await context.new_page()
        await page.goto('http://localhost:8080/team', wait_until='domcontentloaded')
        await page.get_by_role('button', name='Penyusunan Paket', exact=True).click()
        await page.get_by_text('Pengali tersimpan otomatis', exact=True).wait_for()
        if not manager:
            result = await page.evaluate('''async () => {
                const {supabase} = await import('/src/integrations/supabase/client.ts');
                const rows = await supabase.from('team_worksheet_backups').select('id');
                const create = await supabase.rpc('create_team_worksheet_backup');
                const restore = await supabase.rpc('restore_team_worksheet_backup', {document: {}});
                return {rows: rows.data?.length ?? 0, createDenied: Boolean(create.error), restoreDenied: Boolean(restore.error)};
            }''')
            assert result == {'rows': 0, 'createDenied': True, 'restoreDenied': True}
            assert await page.get_by_role('button', name='Unduh cadangan', exact=True).count() == 0
        else:
            async with page.expect_download() as info:
                await page.get_by_role('button', name='Unduh cadangan', exact=True).click()
            download = await info.value
            backup_path = root / 'original.json'
            await download.save_as(str(backup_path))
            original = json.loads(backup_path.read_text())
            original_markup = original['settings']['markup']
            target_markup = '11' if original_markup != '11' else '12'
            try:
                await page.get_by_label('Mark up (%):', exact=True).fill(target_markup)
                await page.get_by_text('Pengali tersimpan otomatis', exact=True).wait_for()
                await page.reload(wait_until='domcontentloaded')
                await page.get_by_role('button', name='Penyusunan Paket', exact=True).click()
                await page.get_by_text('Pengali tersimpan otomatis', exact=True).wait_for()
                assert await page.get_by_label('Mark up (%):', exact=True).input_value() == target_markup
                result = await page.evaluate('''async (document) => {
                    const {supabase} = await import('/src/integrations/supabase/client.ts');
                    const before = await supabase.from('team_base_prices').select('id,price').order('id');
                    if (document.prices.length) document.prices[0].price = -1;
                    else document.version = 2;
                    const restored = await supabase.rpc('restore_team_worksheet_backup', {document});
                    const after = await supabase.from('team_base_prices').select('id,price').order('id');
                    return {rejected: Boolean(restored.error), intact: JSON.stringify(before.data) === JSON.stringify(after.data)};
                }''', original)
                assert result == {'rejected': True, 'intact': True}
            finally:
                await page.set_input_files('input[aria-label="Berkas cadangan lembar kerja"]', str(backup_path))
                await page.get_by_role('button', name='Pulihkan sekarang', exact=True).click()
                await page.get_by_role('button', name='Pulihkan sekarang', exact=True).wait_for(state='hidden')
                await page.get_by_text('Pengali tersimpan otomatis', exact=True).wait_for()
                assert await page.get_by_label('Mark up (%):', exact=True).input_value() == original_markup
            await page.set_viewport_size({'width': 405, 'height': 968})
            assert await page.evaluate('document.documentElement.scrollWidth <= window.innerWidth')
        await browser.close()
    print('Worksheet backup regression passed:', 'manager' if manager else 'member')


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument('--manager', action='store_true')
    group.add_argument('--member', action='store_true')
    args = parser.parse_args()
    asyncio.run(main(args.manager))