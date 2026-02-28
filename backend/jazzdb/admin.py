from django.contrib import admin

from .models import (
    Album,
    AlbumLink,
    Classification,
    Instrument,
    Player,
    PlayerAlbum,
    PlayerClassification,
    PlayerInstrument,
)


class AlbumLinkInline(admin.TabularInline):
    model = AlbumLink
    extra = 1


class PlayerAlbumInline(admin.TabularInline):
    model = PlayerAlbum
    extra = 1


@admin.register(Album)
class AlbumAdmin(admin.ModelAdmin):
    list_display = ("album_id", "title", "recording_year", "label")
    search_fields = ("title", "label")
    inlines = [AlbumLinkInline, PlayerAlbumInline]


@admin.register(Player)
class PlayerAdmin(admin.ModelAdmin):
    list_display = ("player_id", "name_en", "birth_year", "death_year")
    search_fields = ("name_en", "birth_state_country")


admin.site.register(Instrument)
admin.site.register(Classification)
admin.site.register(AlbumLink)
admin.site.register(PlayerAlbum)
admin.site.register(PlayerInstrument)
admin.site.register(PlayerClassification)
