/*
# Add Vision Board Generator to Build Your Business module

1. Purpose
- Adds the existing Vision Board Generator as an ADDITIONAL menu entry inside the "Build Your Business in One Day" module. This is a COPY of the Certification module's Vision Board Generator tool row, not a move. The original Certification row is left completely untouched.

2. Modified Tables
- `tools`: inserts ONE new row.
  - `module_id` = the id of the module named 'build_your_business'.
  - `name` = 'byb_vision_board'.
  - `display_name`, `description`, `icon` = copied from the existing 'vision_board_generator' tool in the 'certification' module ("Vision Board Generator", its description and its "Image" icon).
  - `route` = 'byb-vision-board'.
  - `sort_order` = 2, so it appears after Monetizable Passion Analysis (sort_order 1).
  - `is_active` = true.

3. Security
- No changes to RLS, policies, or grants. No user access rows are inserted; access continues to be governed by the existing access-control system.

4. Idempotency
- The insert only runs when no tool with name 'byb_vision_board' exists, so the migration is safe to run twice.

5. Important Notes
- The new row references the module by stable name ('build_your_business') and copies column values from the certification tool by stable name ('vision_board_generator') — no hardcoded ids — so the migration also replays correctly on a rebuilt database.
*/

DO $$
DECLARE
  v_module_id uuid;
  v_cert_display_name text;
  v_cert_description text;
  v_cert_icon text;
BEGIN
  SELECT id INTO v_module_id FROM modules WHERE name = 'build_your_business';
  IF v_module_id IS NULL THEN
    RAISE EXCEPTION 'Module with name build_your_business not found';
  END IF;

  SELECT display_name, description, icon
  INTO v_cert_display_name, v_cert_description, v_cert_icon
  FROM tools
  WHERE name = 'vision_board_generator'
    AND module_id = (SELECT id FROM modules WHERE name = 'certification')
  LIMIT 1;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Certification vision_board_generator tool not found';
  END IF;

  INSERT INTO tools (module_id, name, display_name, description, icon, route, sort_order, is_active)
  SELECT v_module_id, 'byb_vision_board', v_cert_display_name, v_cert_description, v_cert_icon, 'byb-vision-board', 2, true
  WHERE NOT EXISTS (SELECT 1 FROM tools WHERE name = 'byb_vision_board');
END $$;
