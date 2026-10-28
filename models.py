"""Strict, plugin-owned Pydantic DTOs for the ai-schema-wizard API (AIWIZ-01).

Consumed/produced only through ``ctx.llm`` and the public SDK draft validator.
Every model is ``extra="forbid"`` — an unknown key is a validation error, never
silently dropped — and every string/collection carries an explicit upper bound,
so a hostile or runaway model response cannot become an unbounded payload.

There is deliberately NO Source, actor, origin, name-authority or save field:
the draft is inert data the Core wizard reviews; Core owns Source selection, the
final name and the atomic write. The suggested name travels BESIDE the draft,
never inside it.
"""

from typing import List, Optional

from pydantic import BaseModel, ConfigDict, Field, field_validator

# --- bounds -------------------------------------------------------------------

DESCRIPTION_MIN = 10
DESCRIPTION_MAX = 2000
CATEGORY_MAX = 100

SUGGESTED_NAME_MAX = 255
NAME_MAX = 255
TYPE_STRING_MAX = 50
ICON_KEY_MAX = 100
DESCRIPTION_FIELD_MAX = 2000
OPTION_MAX = 255

MIN_OBJECT_TYPES = 1
MAX_OBJECT_TYPES = 32
MAX_ATTRIBUTES_PER_TYPE = 64
MAX_ATTRIBUTES_TOTAL = 512
MAX_STATUSES = 64
MAX_OPTIONS_PER_ATTRIBUTE = 64

MAX_WARNINGS = 20
MAX_WARNING_LENGTH = 500


class GenerateSchemaRequest(BaseModel):
    """The one user-triggered generation request (D-01).

    ``description`` is bounded on the TRIMMED value; ``category`` is optional.
    Any provider/config/Source/extra field is rejected — the request carries no
    write authority.
    """

    model_config = ConfigDict(extra="forbid")

    description: str = Field(min_length=DESCRIPTION_MIN, max_length=DESCRIPTION_MAX)
    category: Optional[str] = Field(default=None, max_length=CATEGORY_MAX)

    @field_validator("description")
    @classmethod
    def _trimmed_description(cls, value: str) -> str:
        trimmed = value.strip()
        if len(trimmed) < DESCRIPTION_MIN:
            raise ValueError(
                f"description must be at least {DESCRIPTION_MIN} characters"
            )
        return trimmed


class GenerationAttribute(BaseModel):
    """One attribute the model proposes (strict field names, extra forbidden)."""

    model_config = ConfigDict(extra="forbid")

    name: str = Field(min_length=1, max_length=NAME_MAX)
    type_string: str = Field(min_length=1, max_length=TYPE_STRING_MAX)
    description: Optional[str] = Field(default=None, max_length=DESCRIPTION_FIELD_MAX)
    required: bool = False
    is_unique: bool = False
    default_value: Optional[str] = Field(default=None, max_length=DESCRIPTION_FIELD_MAX)
    select_options: Optional[List[str]] = None
    status_option_names: Optional[List[str]] = None
    referenced_object_type_name: Optional[str] = Field(
        default=None, max_length=NAME_MAX
    )
    reference_type_name: Optional[str] = Field(default=None, max_length=NAME_MAX)

    @field_validator("select_options", "status_option_names")
    @classmethod
    def _bounded_options(cls, value: Optional[List[str]]) -> Optional[List[str]]:
        if value is None:
            return None
        if len(value) > MAX_OPTIONS_PER_ATTRIBUTE:
            raise ValueError(
                f"at most {MAX_OPTIONS_PER_ATTRIBUTE} options are allowed per attribute"
            )
        for option in value:
            if len(option) > OPTION_MAX:
                raise ValueError(
                    f"each option must be at most {OPTION_MAX} characters"
                )
        return value


class GenerationObjectType(BaseModel):
    """One ObjectType the model proposes."""

    model_config = ConfigDict(extra="forbid")

    name: str = Field(min_length=1, max_length=NAME_MAX)
    description: Optional[str] = Field(default=None, max_length=DESCRIPTION_FIELD_MAX)
    icon_key: str = Field(default="box", max_length=ICON_KEY_MAX)
    parent_name: Optional[str] = Field(default=None, max_length=NAME_MAX)
    attributes: List[GenerationAttribute] = Field(default_factory=list)

    @field_validator("attributes")
    @classmethod
    def _bounded_attributes(
        cls, value: List[GenerationAttribute]
    ) -> List[GenerationAttribute]:
        if len(value) > MAX_ATTRIBUTES_PER_TYPE:
            raise ValueError(
                f"at most {MAX_ATTRIBUTES_PER_TYPE} attributes are allowed per ObjectType"
            )
        return value


class GenerationStatus(BaseModel):
    """One schema-level Status the model proposes."""

    model_config = ConfigDict(extra="forbid")

    name: str = Field(min_length=1, max_length=NAME_MAX)
    color: Optional[str] = Field(default=None, max_length=50)
    status_category: Optional[str] = Field(default=None, max_length=20)


class GenerationOutput(BaseModel):
    """The single structured completion shape the facade returns."""

    model_config = ConfigDict(extra="forbid")

    suggested_name: Optional[str] = Field(default=None, max_length=SUGGESTED_NAME_MAX)
    description: Optional[str] = Field(default=None, max_length=DESCRIPTION_FIELD_MAX)
    statuses: List[GenerationStatus] = Field(default_factory=list)
    object_types: List[GenerationObjectType]

    @field_validator("statuses")
    @classmethod
    def _bounded_statuses(cls, value: List[GenerationStatus]) -> List[GenerationStatus]:
        if len(value) > MAX_STATUSES:
            raise ValueError(f"at most {MAX_STATUSES} statuses are allowed")
        return value

    @field_validator("object_types")
    @classmethod
    def _bounded_object_types(
        cls, value: List[GenerationObjectType]
    ) -> List[GenerationObjectType]:
        if len(value) < MIN_OBJECT_TYPES:
            raise ValueError("at least one ObjectType is required")
        if len(value) > MAX_OBJECT_TYPES:
            raise ValueError(f"at most {MAX_OBJECT_TYPES} ObjectTypes are allowed")
        total = sum(len(object_type.attributes) for object_type in value)
        if total > MAX_ATTRIBUTES_TOTAL:
            raise ValueError(
                f"at most {MAX_ATTRIBUTES_TOTAL} attributes are allowed overall"
            )
        return value


class GenerateSchemaResponse(BaseModel):
    """The inert handoff: a validated draft plus bounded warnings and an
    optional, non-authoritative name suggestion (D-04)."""

    model_config = ConfigDict(extra="forbid", populate_by_name=True)

    draft: dict
    warnings: List[str] = Field(default_factory=list)
    suggested_name: Optional[str] = Field(
        default=None, alias="suggestedName", max_length=SUGGESTED_NAME_MAX
    )

    @field_validator("warnings")
    @classmethod
    def _bounded_warnings(cls, value: List[str]) -> List[str]:
        if len(value) > MAX_WARNINGS:
            raise ValueError(f"at most {MAX_WARNINGS} warnings are allowed")
        for warning in value:
            if len(warning) > MAX_WARNING_LENGTH:
                raise ValueError(
                    f"each warning must be at most {MAX_WARNING_LENGTH} characters"
                )
        return value
