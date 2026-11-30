# infrastructure

Generic technical pieces that talk to the outside world. They know nothing about features:
features use them, never the other way round (enforced by ESLint).

| Directory                        | Purpose                                                               |
| -------------------------------- | --------------------------------------------------------------------- |
| [storage/](storage/)             | Storage backends behind the `KeyValueStore` interface, and migrations |
| [media-players/](media-players/) | Playing any track source: `MediaPlayer`, the player registry, YouTube |
