Feature: Descriptions: Assets

A description can name images, files and links: its assets. Assets in a
description that is written in the index are written with it; others are
each written on a line of their own.

  Background:
    Given the file "example.png"
    And the file "example-2.png"
    And the file "example.json"

  Rule: Using images

    @api
    Scenario: Using images
      Given an "Example" scenario with the following description text:
        ```
        Image: example.png
        ```
      Then the "Example" scenario should have the following media:
        | image | example.png |

    @api
    Scenario: ...with a line break
      Given an "Example" scenario with the following description text:
        ```
        Image:
          example.png
        ```
      Then the "Example" scenario should have the following media:
        | image | example.png |

    @markdown @html
    Scenario: ...results in lines of their own
      Given an "Example" scenario with the following description text:
        ```
        Image: example.png
        ```
      Then the output should contain:
        ```md
        - Example
          <br>![Example](./example.png)
        ```

  Rule: Using files

    @api
    Scenario: Using files
      Given an "Example" scenario with the following description text:
        ```
        File: example.json
        ```
      Then the "Example" scenario should have the following media:
        | file | example.json |

    @markdown @html
    Scenario: ...results in lines of their own
      Given an "Example" scenario with the following description text:
        ```
        File: example.json
        ```
      Then the output should contain:
        ```md
        - Example
          <br>[example.json](./example.json)
        ```

  Rule: Using links

    A link is always a URL, not a file.

    @api
    Scenario: Using links
      Given an "Example" scenario with the following description text:
        ```
        Link: example.com
        ```
      Then the "Example" scenario should have the following media:
        | link | //example.com |

    @markdown @html
    Scenario: ...results in lines of their own
      Given an "Example" scenario with the following description text:
        ```
        Link: example.com
        ```
      Then the output should contain:
        ```md
        - Example
          <br>[example.com](//example.com)
        ```

  Rule: Showing multiple images, files or links

    Each is on a line of its own, indented under "Images:", "Files:" or "Links:".

    @api
    Scenario: Several can be named on the lines under them
      Given an "Example" scenario with the following description text:
        ```
        Images:
          example-2.png
          example.png
        Files:
          example.json
        Links:
          example.com
          example.org
        ```
      Then the "Example" scenario should have the following media:
        | image | example-2.png |
        | image | example.png   |
        | file  | example.json  |
        | link  | //example.com |
        | link  | //example.org |

  Rule: Ordering the assets

    @api
    Scenario: Assets are stored in the order they were written
      Given an "Example" scenario with the following description text:
        ```
        Link: [Example link](example.com)
        Image: ![First screenshot](example.png)
        File: [Example output](example.json)
        Image: ![Second screenshot](example-2.png)
        ```
      Then the "Example" scenario should have the following media:
        | type  | uri           | text              |
        | link  | //example.com | Example link      |
        | image | example.png   | First screenshot  |
        | file  | example.json  | Example output    |
        | image | example-2.png | Second screenshot |

    @markdown @html
    Scenario: ...and appear in that order in the spec
      Given an "Example" scenario with the following description text:
        ```
        Link: [Example link](example.com)
        Image: ![First screenshot](example.png)
        File: [Example output](example.json)
        Image: ![Second screenshot](example-2.png)
        ```
      Then the output should contain:
        ```md
        - Example
          <br>[Example link](//example.com)
          <br>![First screenshot](./example.png)
          <br>[Example output](./example.json)
          <br>![Second screenshot](./example-2.png)
        ```

  Rule: Using Markdown

    @api
    Scenario: Markdown can give them text
      Given an "Example" scenario with the following description text:
        ```
        Image: ![An example](example.png)
        File:  [A snapshot](example.json)
        Link:  [the docs](example.com)
        ```
      Then the "Example" scenario should have the following media:
        | type  | uri           | text       |
        | image | example.png   | An example |
        | file  | example.json  | A snapshot |
        | link  | //example.com | the docs   |

    @markdown @html
    Scenario: ...which is used as it is
      Given an "Example" scenario with the following description text:
        ```
        Image: ![An example](example.png)
        ```
      Then the output should contain:
        ```md
        - Example
          <br>![An example](./example.png)
        ```

  Rule: Writing relative paths

    Background:
      Given the "html" config is "manual"
      And the file "features/images/example.png"
      And an "Example" feature in "features/Example.feature"

    @api
    Scenario: Paths are written relative to the feature file
      Given an "Example" scenario with the following description text:
        ```
        Image: images/example.png
        ```
      Then the image "images/example.png" should be the file "features/images/example.png"

    @markdown
    Scenario: ...and rendered relative to the README in the index
      Given an "Example" scenario with the following description text:
        ```
        Image: images/example.png
        ```
      Then the output should contain:
        ```md
        - Example
          <br>![Example](./features/images/example.png)
        ```

    @html
    Scenario: ...and relative to the manual's folder in the manual
      Given an "Example" scenario with the following description text:
        ```
        Image: images/example.png
        ```
      Then the "src" attribute of the "Example" image should be "../features/images/example.png"

    @markdown
    Scenario: Markdown images and links in a description's text work the same way
      Given the "markdown.descriptions" config is "5"
      And an "Example" scenario with the following description text:
        ```
        See ![the example](images/example.png).
        ```
      Then the output should contain:
        ```md
        - Example

          See ![the example](./features/images/example.png).
        ```

    @html
    Scenario: ...in the manual, too
      Given an "Example" scenario with the following description text:
        ```
        See ![the example](images/example.png).
        ```
      Then the "src" attribute of the "the example" image should be "../features/images/example.png"

  Rule: Using a specific link protocol

    @api
    Scenario: Using a specific link protocol
      Given an "Example" scenario with the following description text:
        ```
        Link: http://example.com
        ```
      Then the "Example" scenario should have the following media:
        | link | http://example.com |

  Rule: Scenarios condensed in the index show all of their images and links

    @markdown @html
    Scenario: Scenarios condensed in the index show all of their images and links
      Given an "Example" scenario with the following description text:
        ```
        Image: example-2.png
        ```
      And an "Example" scenario with the following description text:
        ```
        Image: example.png
        ```
      Then the output should contain:
        ```md
        - Example
          <br>![Example](./example-2.png)
          <br>![Example](./example.png)
        ```

  Rule: Linked files must exist

    @api
    Scenario Outline: <filetype> must exist
      Given an "Example" scenario with the following description text:
        ```
        <filetype>: missing.png
        ```
      Then the spec should have a "Missing file" error

      Examples:
        | filetype |
        | Images   |
        | Files    |

    @cli
    Scenario Outline: ...or it is a "Missing file" error
      Given an "Example" scenario with the following description text:
        ```
        <filetype>: missing.png
        ```
      Then I should see "✗ Default.feature:2: Missing file: missing.png"

      Examples:
        | filetype |
        | Images   |
        | Files    |

  Rule: Linked files must be in the project

    The project is the git repository the spec is in, so a description can't
    show or copy any other file on the machine that writes the manual.

    @api
    Scenario: Linked files must be in the project
      Given the spec is in a git repository
      And the file "../images/example.png"
      And an "Example" scenario with the following description text:
        ```
        Image: ../images/example.png
        ```
      Then the spec should parse

    @cli
    Scenario: ...or it is a "Not allowed" error
      Given the spec is in a git repository
      And the file "../../outside.png"
      And an "Example" scenario with the following description text:
        ```
        Image: ../../outside.png
        ```
      Then I should see "✗ Default.feature:2: Not allowed: ../../outside.png is outside the project"

    @api
    Scenario: Outside a repository, the project is the spec's directory
      Given the file "../images/example.png"
      And an "Example" scenario with the following description text:
        ```
        Image: ../images/example.png
        ```
      Then the spec should have a "Not allowed" error

    @api
    Scenario: A symbolic link counts where it leads
      Given the file "../../outside.png"
      And the file "logo.png" is a symbolic link to "../../outside.png"
      And an "Example" scenario with the following description text:
        ```
        Image: logo.png
        ```
      Then the spec should have a "Not allowed" error

  Rule: Secret files can't be linked

    Files git ignores, like `.env`, are kept out of the repository and so out
    of the manual; so is anything in `.git`, and anything named like a secret
    even where git doesn't ignore it.

    @api
    Scenario: Secret files can't be linked
      Given the file ".env"
      And an "Example" scenario with the following description text:
        ```
        File: .env
        ```
      Then the spec should have a "Not allowed" error

    @api
    Scenario: ...files in .gitignore
      Given the spec is in a git repository
      And the file ".gitignore":
        ```
        build/
        ```
      And the file "build/report.png"
      And an "Example" scenario with the following description text:
        ```
        Image: build/report.png
        ```
      Then the spec should have a "Not allowed" error

    @api
    Scenario: ...files in .git
      Given the spec is in a git repository
      And an "Example" scenario with the following description text:
        ```
        File: ../.git/config
        ```
      Then the spec should have a "Not allowed" error

    @cli
    Scenario: Checking needs git, in a repository
      Given the spec is in a git repository
      And an "Example" scenario with the following description text:
        ```
        Image: example.png
        ```
      And git isn't installed
      Then the command should fail
      And I should see "✗ Missing git"

  Rule: Assets in a description with other text are written with it

    Background:
      Given an "Example" scenario with the following description text:
        ```
        Example description.
        Image: example.png
        ```

    @markdown @html
    Scenario: Assets in a description with other text are written with it
      Given the "markdown.descriptions" config is "4"
      Then the output should contain:
        ```md
        - Example

          Example description.
          ![Example](./example.png)
        ```

    @markdown @html
    Scenario: ...or on lines of their own when it isn't written
      Then the output should contain:
        ```md
        - Example
          <br>![Example](./example.png)
        ```

  Rule: Assets by themselves are always on lines of their own

    @markdown @html
    Scenario: ...even when their descriptions are written
      Given the "markdown.descriptions" config is "4"
      And an "Example" scenario with the following description text:
        ```
        Image: example.png
        ```
      Then the output should contain:
        ```md
        - Example
          <br>![Example](./example.png)
        ```
