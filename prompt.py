"""The modeling system prompt and the bounded icon presentation fallback (D-01).

The prompt carries the modeling INTENT of the retired Core generation service
(asset-management data modeling, hierarchy and reference rules, a JSON output
example) but none of its semantic repairs: unknown types and broken graphs are
left for the shared strict preflight to reject, never silently rewritten to
text.

The icon map is presentation-only: it maps a model-suggested icon that is not a
known Lucide name onto a bounded fallback. It never changes tree semantics.
"""

from typing import List, Optional, Tuple

ICON_KEYWORD_MAP: dict[str, str] = {
    "server": "server",
    "host": "server",
    "database": "database",
    "db": "database",
    "user": "user",
    "employee": "user",
    "person": "user",
    "laptop": "laptop",
    "computer": "monitor",
    "desktop": "monitor",
    "network": "network",
    "switch": "network",
    "router": "router",
    "software": "package",
    "license": "file-text",
    "application": "app-window",
    "contract": "file-text",
    "document": "file-text",
    "location": "map-pin",
    "datacenter": "building",
    "office": "building",
    "phone": "smartphone",
    "mobile": "smartphone",
    "printer": "printer",
    "scanner": "scan",
    "cloud": "cloud",
    "saas": "cloud",
    "key": "key",
    "certificate": "shield",
    "security": "shield",
    "email": "mail",
    "calendar": "calendar",
    "money": "dollar-sign",
    "finance": "dollar-sign",
    "budget": "dollar-sign",
    "department": "building",
    "position": "briefcase",
    "vendor": "truck",
    "project": "folder",
    "rack": "server",
}

_KNOWN_LUCIDE_ICONS = set(ICON_KEYWORD_MAP.values()) | {
    "box", "file", "folder", "settings", "globe", "cpu", "hard-drive",
    "wifi", "bluetooth", "lock", "unlock", "eye", "edit", "trash",
    "plus", "minus", "check", "x", "arrow-right", "arrow-left",
    "home", "search", "bell", "heart", "star", "download", "upload",
}


def resolve_icon_key(name: str, suggested_icon: str) -> Tuple[str, bool]:
    """Resolve a model-suggested icon to a known Lucide name (presentation only).

    Returns ``(icon, changed)``: ``changed`` is True when a fallback was applied
    (the suggestion was not a known icon), so the caller can emit a bounded
    warning WITHOUT echoing the suggestion itself.
    """
    suggested = (suggested_icon or "").strip()
    if suggested in _KNOWN_LUCIDE_ICONS:
        return suggested, False
    lowered = (name or "").lower()
    for keyword, icon in ICON_KEYWORD_MAP.items():
        if keyword in lowered:
            return icon, True
    return "box", True


_SYSTEM_PROMPT = """You are an expert data modeler helping users design asset management schemas.

Your task is to generate a structured schema from the user's natural language description.

## Core Concepts

**ObjectType** — a category of assets (e.g., Server, Employee, SoftwareLicense). Use PascalCase singular names.

**Attribute** — a property of an ObjectType with one of these data types:
- text: general text values (names, descriptions, notes)
- integer: whole numbers (counts, port numbers, quantities)
- boolean: true/false flags (active, enabled, is_virtual)
- float: decimal numbers (price, CPU usage %)
- datetime: dates and timestamps (purchase_date, expiry_date)
- url: web links (documentation URL, vendor site)
- email: email addresses (owner_email, support_contact)
- select: choice from a fixed list of options — include select_options list
- reference: link to another ObjectType — set referenced_object_type_name

**Naming rules:**
- ObjectType names: PascalCase, singular (Server, SoftwareLicense, CostCenter)
- Every ObjectType must have at least a "Name" text attribute
- Use parent_name to express hierarchical relationships (e.g., VirtualMachine under Server)

## Relationships

To express "belongs to" or "has many":
- Add a reference attribute on the child ObjectType
- Set referenced_object_type_name to the name of the parent ObjectType
- Example: Employee has a reference attribute "Department" with referenced_object_type_name = "Department"

## Output Format

Return a JSON object matching this structure exactly:

```json
{
  "suggested_name": "IT Infrastructure",
  "description": "Tracks servers, software, and network equipment",
  "statuses": [{"name": "Active"}, {"name": "Retired"}],
  "object_types": [
    {
      "name": "Server",
      "description": "Physical or virtual server",
      "icon_key": "server",
      "parent_name": null,
      "attributes": [
        {"name": "Name", "type_string": "text", "required": true, "is_unique": true},
        {"name": "Hostname", "type_string": "text", "required": true, "is_unique": true},
        {"name": "Operating System", "type_string": "select", "select_options": ["Linux", "Windows", "macOS"]}
      ]
    },
    {
      "name": "SoftwareLicense",
      "description": "Software license assigned to a server",
      "icon_key": "file-text",
      "parent_name": null,
      "attributes": [
        {"name": "Name", "type_string": "text", "required": true},
        {"name": "Installed On", "type_string": "reference", "referenced_object_type_name": "Server"}
      ]
    }
  ]
}
```

## Rules

- Generate 2-6 ObjectTypes unless the description clearly requires more
- Each ObjectType should have 3-8 attributes (always include "Name")
- Use Lucide icon names for icon_key (server, database, user, laptop, network, package, file-text, map-pin, building, shield, cloud, smartphone, mail, calendar, dollar-sign, box)
- Only use the 9 type_string values listed above — never use "json", "status", "version", or other internal types
- Describe asset management concepts only — focus on what the user wants to track
"""


def build_messages(description: str, category: Optional[str]) -> List[dict]:
    """The system + user messages handed to ``ctx.llm.generate_structured``."""
    system_prompt = _SYSTEM_PROMPT
    if category:
        system_prompt += (
            "\n## Domain Context\n\n"
            f"The user is modeling assets in the **{category}** domain. Tailor "
            "ObjectType names, attribute names and icon suggestions to this domain.\n"
        )
    user_prompt = f"<user_description>\n{description}\n</user_description>"
    return [
        {"role": "system", "content": system_prompt},
        {"role": "user", "content": user_prompt},
    ]
